const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { parseRSSFeed, discoverRSSFromPage } = require('./rssParser');

const subscriptionsFile = path.join(__dirname, '..', '..', 'data', 'subscriptions.json');

function ensureDataDir() {
    const dataDir = path.dirname(subscriptionsFile);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(subscriptionsFile)) {
        fs.writeFileSync(subscriptionsFile, JSON.stringify([]));
    }
}

function getSubscriptions() {
    ensureDataDir();
    try {
        return JSON.parse(fs.readFileSync(subscriptionsFile, 'utf8'));
    } catch (error) {
        console.error('读取订阅列表失败:', error);
        return [];
    }
}

function saveSubscriptions(subscriptions) {
    ensureDataDir();
    fs.writeFileSync(subscriptionsFile, JSON.stringify(subscriptions, null, 2));
}

function addSubscription(name, url) {
    const subscriptions = getSubscriptions();
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    const newSub = { id, name, url, createdAt: new Date().toISOString() };
    subscriptions.push(newSub);
    saveSubscriptions(subscriptions);
    return newSub;
}

function deleteSubscription(id) {
    let subscriptions = getSubscriptions();
    const originalLength = subscriptions.length;
    subscriptions = subscriptions.filter(s => s.id !== id);
    if (subscriptions.length === originalLength) {
        return false;
    }
    saveSubscriptions(subscriptions);
    return true;
}

async function resolveRssUrl(subscription) {
    const url = subscription.url;

    // 直接是 RSS 链接
    if (url.includes('.xml') || url.includes('rss') || url.includes('feed')) {
        return url;
    }

    // 小宇宙
    if (url.includes('xiaoyuzhoufm.com')) {
        let rssUrl = await discoverRSSFromPage(url);
        if (rssUrl) return rssUrl;

        const podcastIdMatch = url.match(/xiaoyuzhoufm\.com\/podcast\/([^\/]+)/);
        if (podcastIdMatch) {
            const testRss = `https://www.xiaoyuzhoufm.com/podcast/${podcastIdMatch[1]}/rss`;
            try {
                await axios.get(testRss, { timeout: 10000, headers: { 'User-Agent': 'Mozilla/5.0' } });
                return testRss;
            } catch (e) {
                // ignore
            }
        }
    }

    // Apple Podcasts
    if (url.includes('podcasts.apple.com')) {
        const podcastIdMatch = url.match(/id(\d+)/);
        if (podcastIdMatch) {
            const itunesApiUrl = `https://itunes.apple.com/lookup?id=${podcastIdMatch[1]}&entity=podcast`;
            const itunesResponse = await axios.get(itunesApiUrl, {
                timeout: 15000,
                headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' }
            });
            if (itunesResponse.data?.results?.[0]?.feedUrl) {
                return itunesResponse.data.results[0].feedUrl;
            }
        }
    }

    // 通用页面发现 RSS
    const rssUrl = await discoverRSSFromPage(url);
    if (rssUrl) return rssUrl;

    throw new Error('无法找到该播客的RSS订阅源，请确认链接正确');
}

async function getXiaoyuzhouLatestEpisode(subscription) {
    // 1. 访问播客主页，提取第一个 episode ID
    const pageRes = await axios.get(subscription.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' },
        timeout: 15000
    });
    const html = pageRes.data;

    const epMatch = html.match(/episode\/([a-f0-9]+)/);
    if (!epMatch) {
        throw new Error('无法从播客页面找到节目');
    }
    const episodeId = epMatch[1];

    // 2. 访问 episode 页面获取音频和标题
    const epRes = await axios.get(`https://www.xiaoyuzhoufm.com/episode/${episodeId}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' },
        timeout: 15000
    });
    const epHtml = epRes.data;

    const ogAudioMatch = epHtml.match(/<meta\s+property="og:audio"\s+content="([^"]+)"/);
    const ogTitleMatch = epHtml.match(/<meta\s+property="og:title"\s+content="([^"]+)"/);
    const jsonLdMatch = epHtml.match(/"contentUrl":"([^"]+\.m4a)"/);

    const audioUrl = ogAudioMatch ? ogAudioMatch[1].replace(/&amp;/g, '&') : (jsonLdMatch ? jsonLdMatch[1] : null);
    const title = ogTitleMatch ? ogTitleMatch[1] : null;

    if (!audioUrl) {
        throw new Error('无法从节目页面提取音频链接');
    }

    return {
        podcastName: subscription.name,
        rssUrl: subscription.url,
        latestEpisode: {
            title: title || 'Untitled',
            description: '',
            audioUrl: audioUrl,
            pubDate: null
        }
    };
}

async function getLatestEpisode(subscription) {
    // 小宇宙走特殊路径
    if (subscription.url.includes('xiaoyuzhoufm.com')) {
        return await getXiaoyuzhouLatestEpisode(subscription);
    }

    const rssUrl = await resolveRssUrl(subscription);
    const audioItems = await parseRSSFeed(rssUrl);
    if (!audioItems || audioItems.length === 0) {
        throw new Error('RSS中未找到音频节目');
    }
    return {
        podcastName: subscription.name,
        rssUrl,
        latestEpisode: audioItems[0]
    };
}

async function refreshSubscription(subscription) {
    try {
        const info = await getLatestEpisode(subscription);
        return {
            ...subscription,
            rssUrl: info.rssUrl,
            latestEpisode: info.latestEpisode,
            status: 'ok'
        };
    } catch (error) {
        return {
            ...subscription,
            status: 'error',
            errorMessage: error.message
        };
    }
}

module.exports = {
    getSubscriptions,
    addSubscription,
    deleteSubscription,
    getLatestEpisode,
    refreshSubscription,
    resolveRssUrl
};
