// ==UserScript==
// @name         Auto Fill Survey LMS CeLOE iGracias TelU
// @namespace    http://tampermonkey.net/
// @version      5.0
// @description  Auto fill survey iGracias
// @match        https://igracias.telkomuniversity.ac.id/survey/*
// @match        https://igracias.telkomuniversity.ac.id/*survey*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function fillSurvey() {
        const radios = document.querySelectorAll('input[type="radio"]');
        if (radios.length === 0) return false;

        let filledCount = 0;

        // Group berdasarkan name
        const groups = {};
        radios.forEach(radio => {
            const name = radio.name;
            if (name) {
                if (!groups[name]) groups[name] = [];
                groups[name].push(radio);
            }
        });

        // Isi tiap grup
        for (const name in groups) {
            const group = groups[name];
            if (group.length === 2) {
                // Ya/Tidak → pilih yang pertama ("Ya" selalu atas)
                group[0].checked = true;
                filledCount++;
            } else if (group.length >= 3) {
                // Skala kepuasan (3-5 pilihan) → pilih yang terakhir ("Sangat puas" selalu bawah)
                group[group.length - 1].checked = true;
                filledCount++;
            }
        }

        alert(`Survey auto-filled! ${filledCount} kelompok pertanyaan diisi positif (Ya + Sangat puas).`);
        return true;
    }

    // Observer buat pantau perubahan DOM (paling ampuh buat konten dinamis)
    const observer = new MutationObserver((mutations, obs) => {
        if (fillSurvey()) {
            obs.disconnect(); // Stop observer kalau udah berhasil
        }
    });

    // Mulai observe seluruh body
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Backup: coba tiap 1 detik maksimal 30 detik
    let attempts = 0;
    const backupInterval = setInterval(() => {
        attempts++;
        if (fillSurvey()) {
            clearInterval(backupInterval);
        } else if (attempts >= 30) {
            clearInterval(backupInterval);
            observer.disconnect();
            alert('Konten survey lama banget loadingnya atau struktur berubah. Coba refresh halaman atau isi manual dulu.');
        }
    }, 1000);

})();