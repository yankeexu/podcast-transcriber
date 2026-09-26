/**
 * 文件保存工具模块
 * 统一处理转录结果的保存逻辑
 */

const fs = require('fs');
const path = require('path');

/**
 * 权威研究库根目录（统一契约：研究产物只能经 Python 共享包
 * kailash-research-ingress staging 后分类入库，任何服务禁止直写）
 */
const AUTHORITY_ROOTS = [
    '/Volumes/work/研究报告',
    '/Volumes/work/行业报告',
    '/Volumes/work/投资策略'
];

/**
 * fail-closed 守卫：落盘前断言目标路径不在任何权威库根之下。
 * 命中即抛错，绝不允许静默放行。
 * @param {string} p - 待写盘的目标路径
 */
function assertNotAuthorityPath(p) {
    const resolved = path.resolve(String(p));
    for (const root of AUTHORITY_ROOTS) {
        const resolvedRoot = path.resolve(root);
        if (resolved === resolvedRoot || resolved.startsWith(resolvedRoot + path.sep)) {
            throw new Error(
                `blocked 2026-09-03: direct write to authority root; ` +
                `use kailash-research-ingress staging (path: ${resolved})`
            );
        }
    }
    return resolved;
}

/**
 * 保存转录结果到文件
 * @param {Object} result - 转录结果 {transcript, summary}
 * @param {string} tempDir - 临时目录路径
 * @param {boolean} shouldSummarize - 是否包含总结
 * @returns {Array} savedFiles - 保存的文件信息数组
 */
function saveTranscriptionResults(result, tempDir, shouldSummarize = false) {
    const timestamp = Date.now();
    const filePrefix = `podcast_${timestamp}`;
    const savedFiles = [];
    
    console.log('💾 保存转录结果到文件...');
    
    try {
        // 保存转录文本
        if (result.transcript) {
            const transcriptFileName = `${filePrefix}_transcript.txt`;
            const transcriptPath = path.join(tempDir, transcriptFileName);
            assertNotAuthorityPath(transcriptPath);
            
            fs.writeFileSync(transcriptPath, result.transcript, 'utf8');
            
            const transcriptStats = fs.statSync(transcriptPath);
            savedFiles.push({
                type: 'transcript',
                filename: transcriptFileName,
                path: transcriptPath,
                size: transcriptStats.size
            });
            
            console.log(`📄 转录文本已保存: ${transcriptFileName} (${(transcriptStats.size/1024).toFixed(1)}KB)`);
        } else {
            console.warn('⚠️ 没有转录文本可保存');
        }
        
        // 保存AI总结（如果有且需要）
        if (shouldSummarize && result.summary) {
            const summaryFileName = `${filePrefix}_summary.txt`;
            const summaryPath = path.join(tempDir, summaryFileName);
            assertNotAuthorityPath(summaryPath);
            
            fs.writeFileSync(summaryPath, result.summary, 'utf8');
            
            const summaryStats = fs.statSync(summaryPath);
            savedFiles.push({
                type: 'summary',
                filename: summaryFileName,
                path: summaryPath,
                size: summaryStats.size
            });
            
            console.log(`📋 AI总结已保存: ${summaryFileName} (${(summaryStats.size/1024).toFixed(1)}KB)`);
        } else if (shouldSummarize && !result.summary) {
            console.warn('⚠️ 请求了总结但没有总结内容可保存');
        }
        
        console.log(`✅ 成功保存 ${savedFiles.length} 个文件`);
        return savedFiles;
        
    } catch (error) {
        console.error('❌ 保存文件时出错:', error);
        
        // 清理已创建的文件（回滚）
        savedFiles.forEach(file => {
            try {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                    console.log(`🗑️ 已清理失败的文件: ${file.filename}`);
                }
            } catch (cleanupError) {
                console.error(`❌ 清理文件失败: ${file.filename}`, cleanupError);
            }
        });
        
        throw new Error(`文件保存失败: ${error.message}`);
    }
}

/**
 * 博客转录归档目录
 * 默认落服务仓内 output/博客转录（产物由人工经 kailash-research-ingress staging
 * 分类归档进权威库）；可用环境变量 BLOG_TRANSCRIBE_DIR 覆盖，
 * 但指向权威库根会被 assertNotAuthorityPath fail-closed 拦截。
 */
const BLOG_TRANSCRIBE_DIR = process.env.BLOG_TRANSCRIBE_DIR
    || path.join(__dirname, '..', '..', 'output', '博客转录');

/**
 * 清理文件名中的非法字符
 */
function sanitizeFilename(name) {
    return (name || '未命名')
        .replace(/[\/\\:*?"<>|]/g, '')   // 文件系统非法字符
        .replace(/[\x00-\x1f]/g, '')      // 控制字符
        .trim()
        .slice(0, 80);                    // 限制长度
}

/**
 * 将转录产物归档到 BLOG_TRANSCRIBE_DIR/{节目名}/{期名}.md（默认仓内 output/博客转录）
 * @param {Array} savedFiles - saveTranscriptionResults 的产物列表
 * @param {string} episodeTitle - 当期（剧集）标题
 * @param {string} showName - 节目名（可选，缺省归入「未分类」）
 * @returns {Array} 归档文件路径列表
 */
function exportToBlogDir(savedFiles, episodeTitle, showName = '') {
    const exported = [];
    if (!savedFiles || !savedFiles.length) return exported;

    const showDir = path.join(BLOG_TRANSCRIBE_DIR, sanitizeFilename(showName || '未分类'));
    // fail-closed：归档根在 try 之外断言，命中权威库根直接抛错，不被降级日志吞掉
    assertNotAuthorityPath(showDir);

    try {
        fs.mkdirSync(showDir, { recursive: true });

        const baseName = sanitizeFilename(episodeTitle);

        for (const file of savedFiles) {
            if (!file.path || !fs.existsSync(file.path)) continue;

            // 转录正文用期名，其余类型加后缀
            const suffix = file.type === 'transcript' ? '' : `_${file.type || 'output'}`;
            const targetName = `${baseName}${suffix}.md`;
            const targetPath = path.join(showDir, targetName);

            assertNotAuthorityPath(targetPath);
            fs.copyFileSync(file.path, targetPath);
            exported.push(targetPath);
            console.log(`📚 已归档: ${targetPath}`);
        }
    } catch (error) {
        // 归档失败不影响主流程
        console.error('⚠️ 归档到博客转录目录失败:', error.message);
    }

    return exported;
}

/**
 * 清理音频临时文件
 * @param {string} originalAudioPath - 原始音频文件路径
 * @param {Array} audioFiles - 所有音频文件路径数组
 */
function cleanupAudioFiles(originalAudioPath, audioFiles) {
    console.log('🧹 清理音频临时文件...');
    
    try {
        // 清理原始下载文件
        if (fs.existsSync(originalAudioPath)) {
            fs.unlinkSync(originalAudioPath);
            console.log(`🗑️ 已清理原始文件: ${path.basename(originalAudioPath)}`);
        }
        
        // 如果有分割文件，清理分割文件
        if (audioFiles.length > 1) {
            console.log(`🧹 清理 ${audioFiles.length} 个分割文件...`);
            let cleanedCount = 0;
            
            for (const file of audioFiles) {
                if (fs.existsSync(file)) {
                    fs.unlinkSync(file);
                    cleanedCount++;
                }
            }
            
            console.log(`✅ 已清理 ${cleanedCount} 个音频片段文件`);
        }
    } catch (error) {
        console.warn('⚠️ 清理音频文件时出错:', error.message);
        // 清理失败不应该影响主流程
    }
}

/**
 * 检查并创建临时目录
 * @param {string} tempDir - 临时目录路径
 */
function ensureTempDirectory(tempDir) {
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
        console.log(`📁 创建临时目录: ${tempDir}`);
    }
}

module.exports = {
    saveTranscriptionResults,
    cleanupAudioFiles,
    ensureTempDirectory,
    exportToBlogDir,
    assertNotAuthorityPath,
    AUTHORITY_ROOTS,
    BLOG_TRANSCRIBE_DIR
};
