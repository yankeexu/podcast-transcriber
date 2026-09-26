// 双语内容配置
const translations = {
    zh: {
        title: "Podcast提取器",
        subtitle: "只需提供Podcast音频链接，即可获得高质量的文字转录和AI智能总结",
        urlLabel: "Podcast音频链接",
        urlHelper: "支持 Apple Podcasts、小宇宙、RSS订阅源和直接音频链接",
        operationLabel: "操作类型",
        option1Title: "转录并总结",
        option1Desc: "获得转录文本和AI总结",
        option2Title: "仅转录",
        option2Desc: "只获得转录文本",
        audioLangLabel: "音频语言",
        outputLangLabel: "总结语言",
        autoDetect: "自动检测",
        chineseOption: "中文",
        englishOption: "English",
        submitText: "🚀 开始处理",
        resultsTitle: "处理结果",
        transcriptTitle: "转录文本",
        summaryTitle: "AI总结",
        translationTitle: "翻译",
        loadingText: "正在处理您的播客...",
        errorText: "处理过程中出现错误",
        estimatedTime: "预计需要 3-8 分钟...",
        processingTips: "处理中，请耐心等待：",
        tipKeepOpen: "页面请保持打开状态",
        tipLargeFile: "大文件需要更长时间处理",
        tipAutoShow: "处理完成后会自动显示结果",
        stepDownload: "下载音频文件",
        stepTranscribe: "AI语音转录中...",
        stepSummarize: "生成智能总结",
        processingComplete: "处理完成！",
        remainingTime: "预计还需",
        minutes: "分钟",
        almostDone: "即将完成...",
        diarizeLabel: "说话人分离",
        diarizeEnabled: "已启用",
        diarizeDisabled: "未启用",
        speakerCount: "识别说话人",
        langFlag: "🇨🇳",
        langText: "中文",
        searchTitle: "搜索播客",
        searchBtnText: "搜索",
        searching: "搜索中...",
        searchEmpty: "未找到相关播客",
        searchError: "搜索失败",
        episodesBtn: "剧集",
        episodesLoading: "加载剧集中...",
        transcribeLatest: "转录最新",
        transcribeEpisode: "转录"
    },
    en: {
        title: "Podcast Transcriber",
        subtitle: "Just provide a podcast audio link to get high-quality transcription and AI-powered summary",
        urlLabel: "Podcast Audio Link",
        urlHelper: "Supports Apple Podcasts, RSS feeds, Xiaoyuzhou, and direct audio links",
        operationLabel: "Operation Type",
        option1Title: "Transcribe & Summarize",
        option1Desc: "Get transcription and AI summary",
        option2Title: "Transcribe Only",
        option2Desc: "Get transcription text only",
        audioLangLabel: "Audio Language",
        outputLangLabel: "Summary Language",
        autoDetect: "Auto Detect",
        chineseOption: "Chinese",
        englishOption: "English",
        submitText: "🚀 Start Processing",
        resultsTitle: "Results",
        transcriptTitle: "Transcript",
        summaryTitle: "AI Summary",
        translationTitle: "Translation",
        loadingText: "Processing your podcast...",
        errorText: "An error occurred during processing",
        estimatedTime: "Estimated 3-8 minutes...",
        processingTips: "Processing, please wait patiently:",
        tipKeepOpen: "Keep this page open",
        tipLargeFile: "Large files require more processing time",
        tipAutoShow: "Results will display automatically when complete",
        stepDownload: "Download audio file",
        stepTranscribe: "AI transcription in progress...",
        stepSummarize: "Generate smart summary",
        processingComplete: "Processing complete!",
        remainingTime: "Estimated",
        minutes: "minutes remaining",
        almostDone: "Almost done...",
        diarizeLabel: "Speaker Diarization",
        diarizeEnabled: "Enabled",
        diarizeDisabled: "Disabled",
        speakerCount: "Speakers detected",
        langFlag: "🇺🇸",
        langText: "English",
        searchTitle: "Search Podcasts",
        searchBtnText: "Search",
        searching: "Searching...",
        searchEmpty: "No podcasts found",
        searchError: "Search failed",
        episodesBtn: "Episodes",
        episodesLoading: "Loading episodes...",
        transcribeLatest: "Transcribe Latest",
        transcribeEpisode: "Transcribe"
    }
};

// 检测浏览器语言设置
function detectBrowserLanguage() {
    // 尝试从localStorage获取用户之前的选择
    const savedLang = localStorage.getItem('podcast-transcriber-language');
    if (savedLang && (savedLang === 'zh' || savedLang === 'en')) {
        return savedLang;
    }
    
    // 检测浏览器语言
    const browserLang = navigator.language || navigator.userLanguage || 'en';
    
    // 如果是中文（包括简体、繁体、香港、台湾等），返回中文
    if (browserLang.toLowerCase().startsWith('zh')) {
        return 'zh';
    }
    
    // 默认返回英文
    return 'en';
}

// 当前语言状态 - 根据浏览器语言自动检测
let currentLang = detectBrowserLanguage();

// 语言切换功能
function toggleLanguage() {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    
    // 保存用户的语言选择
    localStorage.setItem('podcast-transcriber-language', currentLang);
    
    updateUI();
    updateLanguageToggle();
    
    // 更新HTML lang属性
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
}

// 更新UI文本
function updateUI() {
    const texts = translations[currentLang];
    
    // 更新所有文本元素
    Object.keys(texts).forEach(key => {
        const element = document.getElementById(key);
        if (element) {
            if (key === 'autoDetect' || key === 'chineseOption' || key === 'englishOption') {
                element.textContent = texts[key];
            } else {
                element.textContent = texts[key];
            }
        }
    });
    
    // 更新placeholder
    const urlInput = document.getElementById('podcastUrl');
    urlInput.placeholder = currentLang === 'zh'
        ? 'https://example.com/podcast/episode'
        : 'https://example.com/podcast/example';

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.placeholder = currentLang === 'zh'
            ? '输入播客名称或关键词，如：面基、知行小酒馆'
            : 'Enter podcast name or keyword';
    }
    
    // 更新进度页面的文本元素
    const progressElements = {
        'stepDownloadText': 'stepDownload',
        'stepTranscribeText': 'stepTranscribe', 
        'stepSummarizeText': 'stepSummarize',
        'processingTipsText': 'processingTips',
        'tipLargeFileText': 'tipLargeFile',
        'tipKeepOpenText': 'tipKeepOpen',
        'tipAutoShowText': 'tipAutoShow'
    };
    
    Object.keys(progressElements).forEach(elementId => {
        const element = document.getElementById(elementId);
        const textKey = progressElements[elementId];
        if (element && texts[textKey]) {
            element.textContent = texts[textKey];
        }
    });
    
    // 进度条现在由智能进度条系统统一管理，无需在此处更新
    
    // 如果有下载按钮显示，重新生成以更新语言
    const downloadSection = document.getElementById('downloadSection');
    if (downloadSection && !downloadSection.classList.contains('hidden')) {
        // 获取当前的savedFiles数据并重新生成下载按钮
        updateDownloadButtonsLanguage();
    }
    

}

// ==================== 订阅管理 ====================

// 切换订阅表单显示
function toggleSubscriptionForm() {
    const form = document.getElementById('subscriptionForm');
    form.classList.toggle('hidden');
    if (!form.classList.contains('hidden')) {
        document.getElementById('subName').focus();
    }
}

// 添加订阅
async function addSubscription() {
    const nameInput = document.getElementById('subName');
    const urlInput = document.getElementById('subUrl');
    const name = nameInput.value.trim();
    const url = urlInput.value.trim();

    if (!name || !url) {
        alert(currentLang === 'zh' ? '请填写名称和链接' : 'Please enter name and URL');
        return;
    }

    const saveBtn = document.getElementById('saveSubText');
    const originalText = saveBtn.textContent;
    saveBtn.textContent = currentLang === 'zh' ? '保存中...' : 'Saving...';
    saveBtn.disabled = true;

    try {
        const response = await fetch('/api/subscriptions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, url })
        });
        const result = await response.json();

        if (result.success) {
            nameInput.value = '';
            urlInput.value = '';
            toggleSubscriptionForm();
            await refreshSubscriptions();
        } else {
            alert(result.error || '添加失败');
        }
    } catch (error) {
        console.error('添加订阅失败:', error);
        alert(currentLang === 'zh' ? '添加失败，请检查网络' : 'Failed to add subscription');
    } finally {
        saveBtn.textContent = originalText;
        saveBtn.disabled = false;
    }
}

// 删除订阅
async function deleteSubscription(id) {
    const confirmMsg = currentLang === 'zh' ? '确定要删除这个订阅吗？' : 'Are you sure you want to delete this subscription?';
    if (!confirm(confirmMsg)) return;

    try {
        const response = await fetch(`/api/subscriptions/${id}`, { method: 'DELETE' });
        if (response.ok) {
            await refreshSubscriptions();
        }
    } catch (error) {
        console.error('删除订阅失败:', error);
    }
}

// 刷新订阅列表
async function refreshSubscriptions() {
    const list = document.getElementById('subscriptionList');
    const refreshBtn = document.getElementById('refreshSubBtn');
    refreshBtn.disabled = true;

    try {
        const response = await fetch('/api/subscriptions');
        const result = await response.json();
        renderSubscriptions(result.subscriptions || []);
    } catch (error) {
        console.error('获取订阅列表失败:', error);
        list.innerHTML = `<div class="text-center py-4 text-red-500">${currentLang === 'zh' ? '获取订阅列表失败' : 'Failed to load subscriptions'}</div>`;
    } finally {
        refreshBtn.disabled = false;
    }
}

// 渲染订阅列表
function renderSubscriptions(subscriptions) {
    const list = document.getElementById('subscriptionList');

    if (!subscriptions || subscriptions.length === 0) {
        list.innerHTML = `<div class="text-center py-8 text-slate-500" id="emptySubText">${currentLang === 'zh' ? '暂无订阅，点击右上角添加你喜欢的播客' : 'No subscriptions yet. Click + to add your favorite podcasts'}</div>`;
        return;
    }

    list.innerHTML = subscriptions.map(sub => {
        const latest = sub.latestEpisode;
        const hasLatest = latest && latest.title;
        const pubDate = hasLatest && latest.pubDate ? new Date(latest.pubDate).toLocaleDateString(currentLang === 'zh' ? 'zh-CN' : 'en-US') : '';
        const isError = sub.status === 'error';

        return `
            <div class="bg-slate-50 rounded-xl p-4 border border-slate-200 hover:border-blue-300 transition-all">
                <div class="flex items-start justify-between gap-3">
                    <div class="flex-1 min-w-0">
                        <div class="font-semibold text-slate-800 mb-1 truncate">${escapeHtml(sub.name)}</div>
                        ${isError ? `
                            <div class="text-sm text-red-500">${currentLang === 'zh' ? '刷新失败' : 'Refresh failed'}: ${escapeHtml(sub.errorMessage || '')}</div>
                        ` : hasLatest ? `
                            <div class="text-sm text-slate-600 truncate">
                                <span class="text-blue-600 font-medium">${currentLang === 'zh' ? '最新' : 'Latest'}:</span> ${escapeHtml(latest.title)}
                            </div>
                            ${pubDate ? `<div class="text-xs text-slate-400 mt-0.5">${pubDate}</div>` : ''}
                        ` : `
                            <div class="text-sm text-slate-400">${currentLang === 'zh' ? '暂无节目信息' : 'No episodes found'}</div>
                        `}
                    </div>
                    <div class="flex items-center gap-1 flex-shrink-0">
                        <button
                            type="button"
                            onclick="processSubscriptionLatest('${sub.id}')"
                            ${!hasLatest || isError ? 'disabled' : ''}
                            class="text-sm px-3 py-1.5 rounded-lg font-medium transition-all ${(!hasLatest || isError) ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:shadow-md'}"
                            title="${currentLang === 'zh' ? '处理最新一期' : 'Process latest episode'}"
                        >
                            ${currentLang === 'zh' ? '处理' : 'Process'}
                        </button>
                        <button
                            type="button"
                            onclick="deleteSubscription('${sub.id}')"
                            class="text-sm px-2 py-1.5 text-slate-400 hover:text-red-500 transition-all"
                            title="${currentLang === 'zh' ? '删除' : 'Delete'}"
                        >
                            🗑️
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 处理订阅的最新一期
async function processSubscriptionLatest(subscriptionId) {
    // 生成会话ID
    const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

    const data = {
        operation: document.querySelector('input[name="operation"]:checked').value,
        audioLanguage: document.getElementById('audioLanguage').value,
        outputLanguage: document.getElementById('outputLanguage').value,
        diarize: document.getElementById('diarizeToggle').checked,
        sessionId: sessionId
    };

    // 找到对应的订阅URL并填充到输入框（可选）
    showResults();
    showLoadingWithProgress();

    // 建立SSE连接
    let eventSource = null;
    try {
        eventSource = new EventSource(`/api/progress/${sessionId}`);
        setupProgressListener(eventSource);
    } catch (sseError) {
        console.warn('SSE连接失败:', sseError);
    }

    // 启动智能进度模拟
    startProgressSimulation(null);

    try {
        const response = await fetch(`/api/subscriptions/${subscriptionId}/process-latest`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        stopProgressSimulation();

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
            showResultsContent(result.data, data.operation);
            // 把音频链接填充到主输入框方便用户查看
            document.getElementById('podcastUrl').value = result.data.episodeUrl || '';
        } else {
            showError(result.error || 'Unknown error');
        }
    } catch (error) {
        console.error('处理订阅失败:', error);
        stopProgressSimulation();
        showError(error.message);
    } finally {
        if (eventSource) eventSource.close();
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 表单提交处理
async function processPodcast(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // 生成唯一的会话ID
    const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    const data = {
        url: formData.get('podcastUrl') || document.getElementById('podcastUrl').value,
        operation: formData.get('operation'),
        audioLanguage: document.getElementById('audioLanguage').value,
        outputLanguage: document.getElementById('outputLanguage').value,
        diarize: document.getElementById('diarizeToggle').checked,
        showName: document.getElementById('podcastUrl').dataset.showName || '',
        episodeTitle: document.getElementById('podcastUrl').dataset.episodeTitle || '',
        sessionId: sessionId
    };
    
    console.log('Processing podcast with data:', data);
    
    // 显示结果区域和加载状态
    showResults();
    showLoadingWithProgress();
    
    // 建立SSE连接接收进度更新
    let eventSource = null;
    try {
        eventSource = new EventSource(`/api/progress/${sessionId}`);
        setupProgressListener(eventSource);
    } catch (sseError) {
        console.warn('SSE连接失败，使用模拟进度:', sseError);
    }
    
    try {
        // 调用后端API，设置15分钟超时
        const controller = new AbortController();
        // 移除超时限制以支持长音频处理
        
        // 步骤1: 先获取音频时长估算，带进度反馈
        let estimatedDuration = null;
        
        // 显示预估阶段的进度（使用新的智能进度条）
        
        // 预估开始：使用智能进度条
        if (!smartProgressBar) initializeProgressBar();
        smartProgressBar.updateProgress(7, 'Analyzing audio...', false);
        
        try {
            console.log('🔍 正在预估音频时长...');
            // 为预估接口使用独立的超时控制（30秒）
            const estimateController = new AbortController();
            const estimateTimeoutId = setTimeout(() => estimateController.abort(), 30000);
            
            // 预估中：使用智能进度条
            if (smartProgressBar) {
                smartProgressBar.updateProgress(8, 'Estimating duration...', false);
            }
            
            const estimateResponse = await fetch('/api/estimate-duration', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: data.url }),
                signal: estimateController.signal
            });
            
            clearTimeout(estimateTimeoutId);
            
            if (estimateResponse.ok) {
                const estimateResult = await estimateResponse.json();
                if (estimateResult.success) {
                    estimatedDuration = estimateResult.estimatedDuration;
                    console.log(`📊 获取到音频时长估算: ${Math.round(estimatedDuration / 60)} 分钟`);
                    
                    // 预估完成：使用智能进度条
                    if (smartProgressBar) {
                        smartProgressBar.updateProgress(9, 'Duration estimated', false);
                    }
                }
            }
        } catch (estimateError) {
            console.warn('⚠️ 音频时长预估失败，使用默认估算:', estimateError.message);
            // 预估失败：使用智能进度条
            if (smartProgressBar) {
                smartProgressBar.updateProgress(8, 'Using default estimation', false);
            }
        }
        
        // 步骤2: 启动进度模拟（使用真实音频时长）
        startProgressSimulation(estimatedDuration);
        
        const response = await fetch('/api/process-podcast', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
            signal: controller.signal
        });
        
        // 已移除超时限制
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        // 停止进度模拟
        stopProgressSimulation();
        
        if (result.success) {
            // 处理时长信息（支持估算时长和真实时长）
            const processingMinutes = smartProgressBar ? 
                (Date.now() - smartProgressBar.smartProgress.startTime) / 1000 / 60 : 0;
            
            if (result.data.actualDuration) {
                // 有真实时长，更新学习数据
                const audioMinutes = result.data.actualDuration / 60;
                const actualRatio = processingMinutes / audioMinutes;
                
                console.log(`✅ 真实音频时长: ${audioMinutes.toFixed(1)} 分钟`);
                console.log(`⏱️ 实际处理时间: ${processingMinutes.toFixed(1)} 分钟`);
                console.log(`📊 实际处理比率: ${actualRatio.toFixed(2)}x`);
                
                // 保存处理比率，用于改进未来预估
                localStorage.setItem('audioProcessingRatio', actualRatio.toString());
                
                // 显示时长对比信息
                if (result.data.estimatedDuration) {
                    const estimatedMinutes = result.data.estimatedDuration / 60;
                    console.log(`📏 初始估算: ${estimatedMinutes.toFixed(1)} 分钟 | 真实时长: ${audioMinutes.toFixed(1)} 分钟`);
                }
            } else if (result.data.estimatedDuration) {
                // 只有估算时长
                const estimatedMinutes = result.data.estimatedDuration / 60;
                console.log(`📊 基于文件大小估算: ${estimatedMinutes.toFixed(1)} 分钟`);
            }
            
            showResultsContent(result.data, data.operation);
        } else {
            showError(result.error || 'Unknown error occurred');
        }
        
        // 关闭SSE连接
        if (eventSource) {
            eventSource.close();
            console.log('🔌 SSE连接已关闭');
        }
        
    } catch (error) {
        console.error('Error processing podcast:', error);
        stopProgressSimulation();
        
        // 关闭SSE连接
        if (eventSource) {
            eventSource.close();
            console.log('🔌 SSE连接已关闭（错误）');
        }
        
        if (error.name === 'AbortError') {
            // 超时后检查是否有文件已生成
            console.log('🔄 检测到超时，正在检查处理结果...');
            await checkForCompletedFiles();
        } else {
            showError(error.message);
        }
    }
}

// 检查是否有已完成的文件
async function checkForCompletedFiles() {
    try {
        // 显示检查状态
        showLoadingWithProgress();
        
        // 获取temp目录中的文件列表
        const response = await fetch('/api/temp-files');
        if (!response.ok) {
            throw new Error('无法获取文件列表');
        }
        
        const result = await response.json();
        
        // 查找最新的转录和总结文件
        const allFiles = result.files || [];
        const transcriptFiles = allFiles.filter(f => f.filename.includes('_transcript.md'));
        const summaryFiles = allFiles.filter(f => f.filename.includes('_summary.md'));
        
        if (transcriptFiles.length > 0) {
            // 找到了转录文件，构造成功响应
            const latestTranscript = transcriptFiles[transcriptFiles.length - 1];
            const latestSummary = summaryFiles.find(f => 
                f.filename.startsWith(latestTranscript.filename.split('_transcript')[0])
            );
            
            // 读取文件内容
            const transcriptContent = await fetchFileContent(latestTranscript.filename);
            
            const mockResult = {
                transcript: transcriptContent,
                summary: latestSummary ? await fetchFileContent(latestSummary.filename) : null,
                language: 'zh',
                savedFiles: [
                    {
                        type: 'transcript',
                        filename: latestTranscript.filename,
                        size: latestTranscript.size
                    }
                ]
            };
            
            if (latestSummary) {
                mockResult.savedFiles.push({
                    type: 'summary', 
                    filename: latestSummary.filename,
                    size: latestSummary.size
                });
            }
            
            stopProgressSimulation();
            
            // 显示成功结果
            const operation = latestSummary ? 'transcribe_summarize' : 'transcribe_only';
            showResultsContent(mockResult, operation);
            
            // 显示成功消息
            const successMsg = currentLang === 'zh' ? 
                '✅ 检测到处理已完成！文件已成功生成。' : 
                '✅ Processing completed! Files generated successfully.';
            console.log(successMsg);
            
        } else {
            // 没有找到文件，显示真正的超时错误
            showError('处理超时，请检查网络连接或稍后重试 / Processing timeout, please check network or retry later');
        }
        
    } catch (error) {
        console.error('检查文件时出错:', error);
        showError('处理超时，请检查网络连接或稍后重试 / Processing timeout, please check network or retry later');
    }
}

// 获取文件内容
async function fetchFileContent(filename) {
    try {
        const response = await fetch(`/api/download/${filename}`);
        if (!response.ok) {
            throw new Error(`无法读取文件: ${filename}`);
        }
        return await response.text();
    } catch (error) {
        console.error(`读取文件 ${filename} 失败:`, error);
        return '文件内容读取失败';
    }
}

// 显示结果区域
function showResults() {
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// 显示加载状态
function showLoading() {
    document.getElementById('loadingState').classList.remove('hidden');
    document.getElementById('resultsContent').classList.add('hidden');
    document.getElementById('errorState').classList.add('hidden');
    
    // 禁用提交按钮
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
}

// 显示带进度的加载状态
function showLoadingWithProgress() {
    showLoading();
    
    // 重置进度条（使用新的智能进度条）
    
    // 重置智能进度条
    if (!smartProgressBar) initializeProgressBar();
    smartProgressBar.reset();
}

// ========================================
// 智能进度条系统 - 完全重写版本
// ========================================

class SmartProgressBar {
    constructor() {
        // DOM元素
        this.progressSection = document.getElementById('progressSection');
        this.progressTitle = document.getElementById('progressTitle');
        this.progressStatus = document.getElementById('progressStatus');
        this.progressFill = document.getElementById('progressFill');
        this.progressMessage = document.getElementById('progressMessage');
        
        // 进度状态
        this.currentProgress = 5;
        this.serverProgress = 0;
        this.currentStage = 'preparing';
        this.isActive = false;
        
        // 智能模拟
        this.smartProgress = {
            interval: null,
            startTime: null,
            estimatedDuration: null,
            lastServerUpdate: 0
        };
        
        // 阶段配置
        this.stageConfig = {
            'preparing': { speed: 0.5, maxProgress: 5, message: 'Preparing...' },
            'parsing': { speed: 0.8, maxProgress: 15, message: 'Parsing audio information...' },
            'downloading': { speed: 0.3, maxProgress: 35, message: 'Downloading audio...' },
            'transcribing': { speed: 0.2, maxProgress: 55, message: 'Transcribing audio...' },
            'optimizing': { speed: 0.5, maxProgress: 75, message: 'Optimizing transcript...' },
            'summarizing': { speed: 0.4, maxProgress: 95, message: 'Generating summary...' },
            'translating': { speed: 0.3, maxProgress: 98, message: 'Translating content...' },
            'complete': { speed: 0, maxProgress: 100, message: 'Processing complete!' }
        };
        
        // 多语言支持
        this.translations = {
            zh: {
                title: '处理进度',
                preparing: '准备中...',
                parsing: '解析音频信息...',
                downloading: '下载音频...',
                transcribing: '转录音频...',
                optimizing: '优化转录文本...',
                summarizing: '生成摘要...',
                translating: '翻译内容...',
                complete: '处理完成！'
            },
            en: {
                title: 'Processing Progress',
                preparing: 'Preparing...',
                parsing: 'Parsing audio information...',
                downloading: 'Downloading audio...',
                transcribing: 'Transcribing audio...',
                optimizing: 'Optimizing transcript...',
                summarizing: 'Generating summary...',
                translating: 'Translating content...',
                complete: 'Processing complete!'
            }
        };
    }
    
    // 主要进度更新入口
    updateProgress(progress, message, fromServer = false) {
        if (fromServer) {
            this.serverProgress = progress;
            this.smartProgress.lastServerUpdate = Date.now();
            
            // 识别阶段
            this.detectStage(message, progress);
            
            console.log(`📊 服务器进度更新: ${progress}% - ${message}`);
            
            // 服务器进度更新：始终跳跃到服务器进度（前进或后退）
            if (this.serverProgress !== this.currentProgress) {
                const direction = this.serverProgress > this.currentProgress ? '前进' : '后退';
                console.log(`🔄 进度${direction}: ${this.currentProgress}% → ${this.serverProgress}%`);
                this.currentProgress = this.serverProgress;
            }
        }
        
        // 更新显示
        this.updateProgressDisplay(this.currentProgress, message);
    }
    
    // 检测处理阶段
    detectStage(message, progress) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('download') || lowerMessage.includes('下载')) {
            this.currentStage = 'downloading';
        } else if (lowerMessage.includes('transcrib') || lowerMessage.includes('转录')) {
            this.currentStage = 'transcribing';
        } else if (lowerMessage.includes('optim') || lowerMessage.includes('优化')) {
            this.currentStage = 'optimizing';
        } else if (lowerMessage.includes('summar') || lowerMessage.includes('总结')) {
            this.currentStage = 'summarizing';
        } else if (lowerMessage.includes('translat') || lowerMessage.includes('翻译')) {
            this.currentStage = 'translating';
        } else if (lowerMessage.includes('complete') || lowerMessage.includes('完成')) {
            this.currentStage = 'complete';
        } else if (progress >= 95) {
            this.currentStage = 'complete';
        } else if (progress >= 10) {
            // 如果进度超过10%但没有明确阶段，至少切换到parsing阶段
            if (this.currentStage === 'preparing') {
                this.currentStage = 'parsing';
            }
        }
    }
    
    // 更新进度显示
    updateProgressDisplay(progress, message = null) {
        const roundedProgress = Math.round(progress * 10) / 10;
        const lang = currentLang || 'en';
        
        // 更新百分比
        if (this.progressStatus) {
            this.progressStatus.textContent = `${roundedProgress}%`;
        }
        
        // 更新进度条
        if (this.progressFill) {
            this.progressFill.style.width = `${roundedProgress}%`;
            this.progressFill.setAttribute('aria-valuenow', roundedProgress);
        }
        
        // 更新标题
        if (this.progressTitle) {
            this.progressTitle.textContent = this.translations[lang].title;
        }
        
        // 更新消息 - 始终使用本地化文本，忽略服务器文本
        if (this.progressMessage) {
            let displayMessage;
            if (this.currentStage) {
                displayMessage = this.translations[lang][this.currentStage] || 
                                this.stageConfig[this.currentStage].message;
            } else {
                displayMessage = this.translations[lang].preparing;
            }
            this.progressMessage.textContent = displayMessage;
        }
    }
    
    // 启动智能进度模拟
    startSmartProgress(estimatedDuration = null) {
        this.isActive = true;
        this.smartProgress.startTime = Date.now();
        this.smartProgress.estimatedDuration = estimatedDuration;
        this.currentProgress = Math.max(this.currentProgress, 5);
        
        console.log('🚀 启动智能进度模拟');
        
        this.smartProgress.interval = setInterval(() => {
            this.simulateProgress();
        }, 500); // 每500ms更新一次，更平滑
        
        // 初始显示
        this.updateProgressDisplay(this.currentProgress);
    }
    
    // 智能进度模拟
    simulateProgress() {
        if (!this.isActive || this.currentProgress >= 100) return;
        
        // 计算增量
        const increment = this.calculateProgressIncrement();
        const newProgress = this.currentProgress + increment;
        
        // 设置上限：如果有服务器进度，不超过服务器进度+25%；否则根据阶段设置合理上限
        let maxAllowed = 95;
        if (this.serverProgress > 0) {
            maxAllowed = Math.min(this.serverProgress + 25, 95);
        } else {
            // 没有服务器进度时，根据阶段设置合理的初始上限
            const stageMaxLimits = {
                'preparing': 8,      // 准备阶段最多到8%
                'parsing': 15,       // 解析阶段最多到15%
                'downloading': 25,   // 下载阶段最多到25%
                'transcribing': 35,  // 转录阶段最多到35%
                'optimizing': 55,    // 优化阶段最多到55%
                'summarizing': 75,   // 摘要阶段最多到75%
                'translating': 85,   // 翻译阶段最多到85%
                'complete': 100      // 完成阶段到100%
            };
            maxAllowed = stageMaxLimits[this.currentStage] || 95;
        }
        
        this.currentProgress = Math.min(newProgress, maxAllowed);
        
        // 更新显示
        this.updateProgressDisplay(this.currentProgress);
    }
    
    // 计算进度增量
    calculateProgressIncrement() {
        const stageMultipliers = {
            'preparing': 0.6,     // 准备阶段中等速度
            'parsing': 0.8,       // 解析阶段较快
            'downloading': 0.3,   // 下载阶段较慢
            'transcribing': 0.2,  // 转录阶段最慢
            'optimizing': 0.5,    // 优化阶段中等
            'summarizing': 0.4,   // 摘要阶段中等
            'translating': 0.3,   // 翻译阶段较慢
            'complete': 0         // 完成阶段不增长
        };
        
        const baseIncrement = 0.5; // 基础增量
        const multiplier = stageMultipliers[this.currentStage] || 0.3;
        const randomFactor = 0.5 + Math.random() * 0.5; // 0.5-1.0的随机因子
        
        return baseIncrement * multiplier * randomFactor;
}

// 停止进度模拟
    stopSmartProgress() {
        this.isActive = false;
        
        if (this.smartProgress.interval) {
            clearInterval(this.smartProgress.interval);
            this.smartProgress.interval = null;
        }
        
        // 设置为完成状态
        this.currentProgress = 100;
        this.currentStage = 'complete';
        this.updateProgressDisplay(100);
        
        console.log('🏁 进度模拟已停止');
    }
    
    // 重置进度条
    reset() {
        this.stopSmartProgress();
        this.currentProgress = 5;
        this.serverProgress = 0;
        this.currentStage = 'preparing';
        this.smartProgress.lastServerUpdate = 0;
        this.updateProgressDisplay(5);
    }
}

// 全局进度条实例
let smartProgressBar = null;

// 初始化进度条
function initializeProgressBar() {
    smartProgressBar = new SmartProgressBar();
}

// 兼容性函数 - 保持与现有代码的接口
function startProgressSimulation(audioDuration = null) {
    if (!smartProgressBar) initializeProgressBar();
    smartProgressBar.startSmartProgress(audioDuration);
}

function stopProgressSimulation() {
    if (smartProgressBar) {
        smartProgressBar.stopSmartProgress();
    }
}

// 显示结果内容
function showResultsContent(data, operation = 'transcribe_only') {
    document.getElementById('loadingState').classList.add('hidden');
    document.getElementById('errorState').classList.add('hidden');
    document.getElementById('resultsContent').classList.remove('hidden');

    // 显示播客标题（如果有）
    if (data.podcastTitle) {
        const podcastTitleSection = document.getElementById('podcastTitleSection');
        const podcastTitleText = document.getElementById('podcastTitleText');

        podcastTitleText.textContent = data.podcastTitle;
        podcastTitleSection.classList.remove('hidden');
    }

    // 显示说话人信息（如果启用了说话人分离）
    if (data.diarization && data.speakerCount > 0) {
        const speakerSection = document.getElementById('podcastTitleSection');
        if (speakerSection) {
            const badge = document.createElement('span');
            badge.className = 'inline-flex items-center gap-1.5 ml-3 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium';
            badge.innerHTML = `🎙️ <span id="speakerBadgeText">${translations[currentLang].speakerCount}: ${data.speakerCount}</span>`;
            speakerSection.querySelector('#podcastTitleText').after(badge);
        }
    }

    // 准备标签页数据
    const tabs = [];
    
    // AI总结标签（如果有）
    if (data.summary) {
        tabs.push({
            id: 'summary',
            icon: '🤖',
            title: currentLang === 'zh' ? 'AI总结' : 'AI Summary',
            content: data.summary,
            contentId: 'summaryTabContent'
        });
    }
    
    // 转录文本标签（总是有）
    tabs.push({
        id: 'transcript',
        icon: '📝',
        title: currentLang === 'zh' ? '转录文本' : 'Transcript',
        content: data.transcript || 'No transcript available',
        contentId: 'transcriptTabContent'
    });
    
    // 翻译标签（如果需要且有翻译内容）
    if (data.needsTranslation && data.translation) {
        tabs.push({
            id: 'translation',
            icon: '🌍',
            title: currentLang === 'zh' ? '翻译' : 'Translation',
            content: data.translation,
            contentId: 'translationTabContent'
        });
        console.log('🌍 显示翻译内容');
    } else {
        console.log('✅ 无需显示翻译');
    }
    
    // 创建标签页导航
    createTabNavigation(tabs);
    
    // 填充标签页内容
    populateTabContent(tabs);
    
    // 激活第一个标签页
    if (tabs.length > 0) {
        activateTab(tabs[0].id);
    }
    
    // 显示下载按钮（如果有保存的文件）
    showDownloadButtons(data.savedFiles || []);
    
    // 重新启用提交按钮
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = false;
    submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
}

// 显示错误状态
function showError(errorMessage) {
    document.getElementById('loadingState').classList.add('hidden');
    document.getElementById('resultsContent').classList.add('hidden');
    document.getElementById('errorState').classList.remove('hidden');
    
    const errorDetails = document.getElementById('errorDetails');
    errorDetails.textContent = errorMessage;
    
    // 重新启用提交按钮
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = false;
    submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
}

// 验证播客链接格式
function validatePodcastUrl(url) {
    // Apple Podcasts URL pattern
    const applePodcastsPattern = /^https:\/\/podcasts\.apple\.com\//;
    // 小宇宙 URL pattern (修正域名)
    const xiaoyuzhouPattern = /^https:\/\/(www\.)?xiaoyuzhoufm\.com\//;
    // 通用音频文件URL
    const audioFilePattern = /\.(mp3|wav|m4a|aac|ogg)(\?.*)?$/i;
    
    return applePodcastsPattern.test(url) || 
           xiaoyuzhouPattern.test(url) || 
           audioFilePattern.test(url) ||
           url.includes('podcast') ||
           url.includes('audio');
}

// 表单验证
document.getElementById('podcastUrl').addEventListener('input', function(e) {
    const url = e.target.value;
    if (url && !validatePodcastUrl(url)) {
        e.target.setCustomValidity(currentLang === 'zh' 
            ? '请输入有效的播客链接' 
            : 'Please enter a valid podcast link');
    } else {
        e.target.setCustomValidity('');
    }
});

// 监听操作类型变化的函数（将在主初始化中调用）
function setupOperationTypeListeners() {
    const operationRadios = document.querySelectorAll('input[name="operation"]');
    operationRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            const outputLanguageContainer = document.getElementById('outputLanguage').closest('div');
            if (this.value === 'transcribe_only') {
                outputLanguageContainer.style.opacity = '0.5';
                document.getElementById('outputLanguage').disabled = true;
            } else {
                outputLanguageContainer.style.opacity = '1';
                document.getElementById('outputLanguage').disabled = false;
            }
        });
    });
}

// 显示下载按钮
function showDownloadButtons(savedFiles) {
    const downloadSection = document.getElementById('downloadSection');
    const downloadButtons = document.getElementById('downloadButtons');
    
    if (!savedFiles || savedFiles.length === 0) {
        downloadSection.classList.add('hidden');
        return;
    }
    
    // 清空之前的链接
    downloadButtons.innerHTML = '';
    
    // 为每个保存的文件创建下载链接（过滤掉原始转录）
    savedFiles.forEach(file => {
        // 只显示优化后的转录和AI总结，不显示原始转录
        if (file.type === 'original_transcript') {
            return; // 跳过原始转录文件
        }
        
        const link = document.createElement('a');
        link.href = `/api/download/${file.filename}`;
        link.download = file.filename;
        link.className = 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 no-underline';
        
        const buttonTextMap = {
            'transcript': currentLang === 'zh' ? 'Download Transcript' : 'Download Transcript',
            'summary': currentLang === 'zh' ? 'Download Summary' : 'Download Summary',
            'translation': currentLang === 'zh' ? 'Download Translation' : 'Download Translation'
        };
        
        const buttonText = buttonTextMap[file.type] || `Download ${file.type}`;
        
        // 创建文本内容
        const textSpan = document.createElement('span');
        textSpan.textContent = buttonText;
        
        // 添加到链接中
        link.appendChild(textSpan);
        
        downloadButtons.appendChild(link);
    });
    
    // 显示下载区域
    downloadSection.classList.remove('hidden');
}

// 更新下载按钮的语言
function updateDownloadButtonsLanguage() {
    const downloadButtons = document.getElementById('downloadButtons');
    if (!downloadButtons) return;
    
    // 从现有链接中提取文件信息
    const links = downloadButtons.querySelectorAll('a[download]');
    const savedFiles = [];
    
    links.forEach(link => {
        const filename = link.getAttribute('download');
        const linkText = link.textContent;
        
        // 根据文件名判断类型
        let type = 'unknown';
        if (filename.includes('_transcript.')) {
            type = 'transcript';
        } else if (filename.includes('_summary.')) {
            type = 'summary';
        } else if (filename.includes('_translation.')) {
            type = 'translation';
        }
        
        // 从链接文本中提取文件大小（提取括号中的内容）
        let size = 0;
        const sizeMatch = linkText.match(/\((\d+\.?\d*)\s*(KB|MB|GB)\)/);
        if (sizeMatch) {
            const value = parseFloat(sizeMatch[1]);
            const unit = sizeMatch[2];
            if (unit === 'KB') size = value * 1024;
            else if (unit === 'MB') size = value * 1024 * 1024;
            else if (unit === 'GB') size = value * 1024 * 1024 * 1024;
        }
        
        savedFiles.push({
            filename: filename,
            type: type,
            size: size
        });
    });
    
    // 重新生成下载链接
    if (savedFiles.length > 0) {
        showDownloadButtons(savedFiles);
    }
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 语言切换功能已在上方定义，此处移除重复

// 更新语言切换按钮
function updateLanguageToggle() {
    const toggle = document.getElementById('languageToggle');
    const texts = translations[currentLang];
    if (toggle && texts) {
        toggle.innerHTML = `<span class="mr-2">${texts.langFlag}</span>${texts.langText}`;
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 设置正确的语言属性
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';

    // 根据浏览器语言设置总结语言的默认值
    const outputLanguageSelect = document.getElementById('outputLanguage');
    if (outputLanguageSelect) {
        outputLanguageSelect.value = currentLang; // 使用浏览器检测的语言
    }

    updateUI();
    updateLanguageToggle();

    // 设置操作类型监听器
    setupOperationTypeListeners();

    // 设置说话人分离开关监听器
    setupDiarizeToggleListener();

    // 加载订阅列表
    refreshSubscriptions();
});

// 说话人分离开关监听
function setupDiarizeToggleListener() {
    const toggle = document.getElementById('diarizeToggle');
    const status = document.getElementById('diarizeStatus');
    if (toggle && status) {
        toggle.addEventListener('change', function() {
            if (this.checked) {
                status.textContent = translations[currentLang].diarizeEnabled;
            } else {
                status.textContent = translations[currentLang].diarizeDisabled;
            }
        });
    }
}

// 移除了自动检查已完成文件的功能，让用户每次都有干净的开始

// 标签页相关函数
function createTabNavigation(tabs) {
    const tabNavigation = document.getElementById('tabNavigation');
    tabNavigation.innerHTML = '';
    
    tabs.forEach(tab => {
        const tabButton = document.createElement('button');
        tabButton.className = 'tab-button';
        tabButton.setAttribute('data-tab', tab.id);
        tabButton.innerHTML = `
            <span>${tab.icon}</span>
            <span>${tab.title}</span>
        `;
        
        tabButton.addEventListener('click', () => activateTab(tab.id));
        tabNavigation.appendChild(tabButton);
    });
}

function populateTabContent(tabs) {
    tabs.forEach(tab => {
        const contentElement = document.getElementById(tab.contentId);
        if (contentElement) {
            const textElement = contentElement.querySelector('.prose');
            if (textElement) {
                textElement.innerHTML = marked.parse(tab.content);
            }
        }
    });
}

function activateTab(tabId) {
    // 移除所有活动状态
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // 激活选中的标签页
    const activeButton = document.querySelector(`[data-tab="${tabId}"]`);
    const activeContent = document.getElementById(`${tabId}TabContent`);
    
    if (activeButton && activeContent) {
        activeButton.classList.add('active');
        activeContent.classList.remove('hidden');
    }
    
    // 显示下载区域
    const downloadSection = document.getElementById('downloadSection');
    if (downloadSection) {
        downloadSection.classList.remove('hidden');
    }
}

// SSE 进度监听函数
function setupProgressListener(eventSource) {
    eventSource.onmessage = function(event) {
        try {
            const data = JSON.parse(event.data);
            
            if (data.type === 'progress') {
                // 使用新的智能进度条系统
                if (smartProgressBar) {
                    smartProgressBar.updateProgress(data.progress, data.stageText, true);
                }
                
                console.log(`📊 收到进度更新: ${data.progress}% - ${data.stageText}`);
            } else if (data.type === 'connected') {
                console.log('✅ SSE连接已建立:', data.sessionId);
            }
        } catch (error) {
            console.error('解析SSE数据失败:', error);
        }
    };
    
    eventSource.onerror = function(error) {
        console.error('SSE连接错误:', error);
        eventSource.close();
    };
}

// 兼容性函数 - 更新进度显示
function updateProgressDisplay() {
    // 新系统中由 SmartProgressBar 内部处理
    if (smartProgressBar) {
        smartProgressBar.updateProgressDisplay(smartProgressBar.currentProgress);
    }
}

// ==================== 播客搜索 ====================

// 翻译快捷读取（用于动态渲染的内容，无对应元素 id）
function T(key) {
    return (translations[currentLang] && translations[currentLang][key]) || key;
}

let searchShows = [];      // 当前搜索结果
let searchEpisodes = {};   // showIdx -> 剧集数组（缓存）

async function searchPodcasts(event) {
    event.preventDefault();

    const input = document.getElementById('searchInput');
    const q = input.value.trim();
    if (!q) return;

    const resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = `<div class="text-center py-6 text-slate-500">${T('searching')}</div>`;

    try {
        const resp = await fetch(`/api/search-podcasts?q=${encodeURIComponent(q)}`);
        const result = await resp.json();
        if (!result.success) throw new Error(result.error || 'search failed');

        searchShows = result.data || [];
        searchEpisodes = {}; // 清空剧集缓存
        renderSearchResults();
    } catch (e) {
        resultsDiv.innerHTML = `<div class="text-center py-6 text-red-500">${T('searchError')}: ${escapeHtml(e.message)}</div>`;
    }
}

function renderSearchResults() {
    const resultsDiv = document.getElementById('searchResults');

    if (!searchShows.length) {
        resultsDiv.innerHTML = `<div class="text-center py-6 text-slate-500">${T('searchEmpty')}</div>`;
        return;
    }

    resultsDiv.innerHTML = searchShows.map((show, idx) => `
        <div class="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div class="flex items-center gap-3">
                <img src="${escapeHtml(show.artwork || '')}" alt=""
                     class="w-14 h-14 rounded-lg flex-shrink-0 bg-slate-200"
                     onerror="this.style.visibility='hidden'">
                <div class="flex-1 min-w-0">
                    <div class="font-medium text-slate-800 truncate">${escapeHtml(show.name)}</div>
                    <div class="text-sm text-slate-500 truncate">${escapeHtml(show.artist || '')}</div>
                </div>
                <div class="flex gap-2 flex-shrink-0">
                    <button type="button" onclick="toggleEpisodes(${idx})"
                            class="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 border border-blue-200 transition-all">
                        ${T('episodesBtn')}
                    </button>
                    <button type="button" onclick="transcribeLatest(${idx})"
                            class="text-sm bg-blue-600 text-white hover:bg-blue-700 font-medium px-3 py-1.5 rounded-lg transition-all">
                        ${T('transcribeLatest')}
                    </button>
                </div>
            </div>
            <div id="episodes-${idx}" class="hidden mt-3 space-y-2"></div>
        </div>
    `).join('');
}

async function toggleEpisodes(showIdx) {
    const container = document.getElementById(`episodes-${showIdx}`);

    // 已展开则收起
    if (!container.classList.contains('hidden')) {
        container.classList.add('hidden');
        return;
    }
    container.classList.remove('hidden');

    // 有缓存直接渲染
    if (searchEpisodes[showIdx]) {
        renderEpisodes(showIdx);
        return;
    }

    container.innerHTML = `<div class="text-sm text-slate-500 py-2 px-1">${T('episodesLoading')}</div>`;
    try {
        const show = searchShows[showIdx];
        const resp = await fetch(`/api/podcast-episodes?feedUrl=${encodeURIComponent(show.feedUrl)}&limit=10`);
        const result = await resp.json();
        if (!result.success) throw new Error(result.error || 'failed');

        searchEpisodes[showIdx] = result.data || [];
        renderEpisodes(showIdx);
    } catch (e) {
        container.innerHTML = `<div class="text-sm text-red-500 py-2 px-1">${T('searchError')}: ${escapeHtml(e.message)}</div>`;
    }
}

function renderEpisodes(showIdx) {
    const container = document.getElementById(`episodes-${showIdx}`);
    const episodes = searchEpisodes[showIdx] || [];

    if (!episodes.length) {
        container.innerHTML = `<div class="text-sm text-slate-500 py-2 px-1">${T('searchEmpty')}</div>`;
        return;
    }

    container.innerHTML = episodes.map((ep, epIdx) => `
        <div class="flex items-center gap-3 bg-white rounded-lg p-3 border border-slate-100">
            <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-slate-700 truncate">${escapeHtml(ep.title)}</div>
                <div class="text-xs text-slate-400">${escapeHtml(formatPubDate(ep.pubDate))}</div>
            </div>
            <button type="button" onclick="transcribeEpisode(${showIdx}, ${epIdx})"
                    class="text-xs bg-blue-600 text-white hover:bg-blue-700 font-medium px-3 py-1.5 rounded-lg transition-all flex-shrink-0">
                ${T('transcribeEpisode')}
            </button>
        </div>
    `).join('');
}

// 转录最新一集（剧集列表的第一项）
async function transcribeLatest(showIdx) {
    if (!searchEpisodes[showIdx] || !searchEpisodes[showIdx].length) {
        try {
            const show = searchShows[showIdx];
            const resp = await fetch(`/api/podcast-episodes?feedUrl=${encodeURIComponent(show.feedUrl)}&limit=1`);
            const result = await resp.json();
            if (!result.success || !result.data || !result.data.length) {
                throw new Error(result.error || 'no episodes');
            }
            searchEpisodes[showIdx] = result.data;
        } catch (e) {
            alert(T('searchError') + ': ' + e.message);
            return;
        }
    }
    transcribeEpisode(showIdx, 0);
}

// 转录指定剧集：把音频直链填入主页表单并提交，复用现有转录流程（进度条/SSE/语言设置不变）
function transcribeEpisode(showIdx, epIdx) {
    const ep = (searchEpisodes[showIdx] || [])[epIdx];
    if (!ep || !ep.audioUrl) return;

    const urlInput = document.getElementById('podcastUrl');
    urlInput.value = ep.audioUrl;
    // 记录节目名和期名，供后端归档到 博客转录/{节目名}/{期名}.md
    urlInput.dataset.showName = (searchShows[showIdx] || {}).name || '';
    urlInput.dataset.episodeTitle = ep.title || '';

    const form = document.getElementById('podcastForm');
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.requestSubmit();
}

function formatPubDate(s) {
    if (!s) return '';
    const d = new Date(s);
    return isNaN(d.getTime()) ? s : d.toLocaleDateString(currentLang === 'zh' ? 'zh-CN' : 'en-US');
}
