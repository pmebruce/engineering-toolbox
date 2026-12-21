# 工程工具箱 A 版

所有入口共用根目錄 appearance.js。主題固定為淺色。頁首使用 .tool-hero 和 .tool-hero-nav，只保留一個 .tool-home-link。舊版靜態頁由 normalizeHeader 沿用原連結。React 頁面保留原有控制項。

新卡片使用 .et-card，欄位 .et-input，主要結果 .et-result 搭配 .et-reading，推導 .et-formula，警告 .et-warning，錯誤 .et-error。文字色與底色成對設定，避免透明深色底。手機標題 24px、章節 20px、標籤與單位 17px、輸入 18px、主值 38px、次值 22px、說明 16px。

## 瀏覽器測試

在工程工具箱根目錄執行

```sh
python -m pip install playwright
python -m playwright install chromium webkit
python qa/check.py --candidate
python qa/check.py
python qa/check.py --webkit
```

第一輪以本機 appearance.js 套用於已上線頁面。第二輪檢查線上版本。完整靜態鏡像可用 --local 指定各專案的上一層目錄。測試採全新瀏覽器及深色系統偏好，停用 Service Worker。用 320、375、390、430、768、1280 像素檢查回首頁連結、頁寬、裁切、文字估算對比與預設值，另測手機分頁。漸層取首色，圖表畫布、SVG、裝置快取及實機排版需另驗。每個入口核對一個預設結果，調整工程模型時須獨立驗算並更新 CASES。

WebKit 以行動裝置模式檢查 320、390、430 px。直式手機的頁首左右各留 16 px，返回連結距左側 32 px，高度 46 px。安全區較大的裝置另計。
