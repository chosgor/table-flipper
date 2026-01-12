const formats = [
    { id: "json_aoa", title: "JSON AoA" },
    { id: "json_aoo", title: "JSON AoO" },
    { id: "md", title: "Markdown" },
    { id: "md_records", title: "Markdown records" }
];

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "copy_table_as",
        title: "Copy table as",
        contexts: ["all"]
    });

    for (const f of formats) {
        chrome.contextMenus.create({
            id: f.id,
            parentId: "copy_table_as",
            title: f.title,
            contexts: ["all"]
        });
    }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    chrome.tabs.sendMessage(tab.id, { action: "copy", format: info.menuItemId });
});