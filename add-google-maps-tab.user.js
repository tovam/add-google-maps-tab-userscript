// ==UserScript==
// @name         Google Search - Add Maps Tab
// @namespace    http://tampermonkey.net/
// @version      0.2
// @description  Add a "Maps" entry to the top menu on Google search pages, based on the "Images" item
// @match        https://www.google.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    if (location.pathname !== '/search') return;

    function findImagesLink() {
        const links = Array.from(document.querySelectorAll('a'));
        return links.find(a => a.textContent.trim() === 'Images');
    }

    function mapsTabAlreadyExists(container) {
        if (!container) return false;
        const spans = container.querySelectorAll('span');
        return Array.from(spans).some(span => span.textContent.trim() === 'Maps');
    }

    function buildMapsUrl() {
        const url = new URL(window.location.href);
        const q = url.searchParams.get('q') || '';
        return location.origin + '/maps?q=' + encodeURIComponent(q);
    }

    function addMapsTab() {
        const imagesLink = findImagesLink();
        if (!imagesLink) return;

        const listItemDiv = imagesLink.closest('div[role="listitem"]');
        if (!listItemDiv) return;

        const menuContainer = listItemDiv.parentElement;
        if (!menuContainer) return;

        if (mapsTabAlreadyExists(menuContainer)) return;

        const mapsItem = listItemDiv.cloneNode(true);
        const link = mapsItem.querySelector('a');
        const labelSpan = mapsItem.querySelector('span');

        if (!link || !labelSpan) return;

        labelSpan.textContent = 'Maps';
        link.href = buildMapsUrl();

        if (listItemDiv.nextSibling) {
            menuContainer.insertBefore(mapsItem, listItemDiv.nextSibling);
        } else {
            menuContainer.appendChild(mapsItem);
        }
    }

    function init() {
        let attempts = 0;
        const maxAttempts = 20;

        const intervalId = setInterval(() => {
            attempts++;
            addMapsTab();

            const spans = document.querySelectorAll('div[role="listitem"] span');
            const linkAdded = Array.from(spans).some(span => span.textContent.trim() === 'Maps');

            if (linkAdded || attempts >= maxAttempts) {
                clearInterval(intervalId);
            }
        }, 250);
    }

    init();
})();
