'use strict';

const httpUtils = require('./http');

const FEED_URL = 'https://haus-automatisierung.com/feed.xml';

function getTagContent(xml, tag) {
    return xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]?.trim() ?? null;
}

// The feed uses local midnight as publish time, so format in the same timezone (GitHub Actions runs in UTC)
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-CA', { timeZone: 'Europe/Berlin' });
}

async function getLatestPosts(limit = 5) {
    const feed = await httpUtils.getText(FEED_URL);

    if (typeof feed !== 'string') {
        return [];
    }

    // Titles stay XML-escaped, so they have to be rendered unescaped in the template
    return [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)]
        .map(([, item]) => ({
            title: getTagContent(item, 'title')?.replace(/[[\]]/g, '\\$&'),
            url: getTagContent(item, 'link'),
            pubDate: getTagContent(item, 'pubDate'),
        }))
        .filter(post => post.title && post.url && post.pubDate)
        .slice(0, limit)
        .map(post => ({ title: post.title, url: post.url, date: formatDate(post.pubDate) }));
}

module.exports = {
    getLatestPosts,
};
