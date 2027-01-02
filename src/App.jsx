/** @jsxRuntime classic */
/** @jsx __h */
/** @jsxFrag Fragment */
import React, { Fragment, useState, useEffect, useRef, useCallback } from "react";
import { erpPending, erpLogin, erpHome } from "./erpLogin.js";

// ── ICONS (Lucide-style SVG, inlined) ─────────────────────────────────────
const ICONS = {"star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" />","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","layout-dashboard":"<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />","calendar-days":"<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M8 13h.01\" /> <path d=\"M12 13h.01\" /> <path d=\"M16 13h.01\" /> <path d=\"M8 17h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M16 17h.01\" />","calendar-range":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M16 2v3\" /> <path d=\"M3 9h18\" /> <path d=\"M8 2v3\" /> <path d=\"M17 13h-6\" /> <path d=\"M13 17H7\" /> <path d=\"M7 13h.01\" /> <path d=\"M17 17h.01\" />","wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /> <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />","chart-column":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16 9-5.5 5.5L8 12\" />","circle-x":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m15 9-6 6\" /> <path d=\"m9 9 6 6\" />","triangle-alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" />","clipboard-list":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"M12 11h4\" /> <path d=\"M12 16h4\" /> <path d=\"M8 11h.01\" /> <path d=\"M8 16h.01\" />","trash-2":"<path d=\"M10 11v6\" /> <path d=\"M14 11v6\" /> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /> <path d=\"M3 6h18\" /> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /> <line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /> <circle cx=\"12\" cy=\"14\" r=\"8\" />","square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" />","hourglass":"<path d=\"M5 22h14\" /> <path d=\"M5 2h14\" /> <path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\" /> <path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\" />","smartphone":"<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\" /> <path d=\"M12 18h.01\" />","building-2":"<path d=\"M10 12h4\" /> <path d=\"M10 8h4\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /> <path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />","message-square":"<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" />","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />","siren":"<path d=\"M7 18v-6a5 5 0 1 1 10 0v6\" /> <path d=\"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z\" /> <path d=\"M21 12h1\" /> <path d=\"M18.5 4.5 18 5\" /> <path d=\"M2 12h1\" /> <path d=\"M12 2v1\" /> <path d=\"m4.929 4.929.707.707\" /> <path d=\"M12 12v6\" />","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />","lock-open":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 9.9-1\" />","camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />","landmark":"<path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" />","key-round":"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />","notebook-pen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" /> <path d=\"M2 6h4\" /> <path d=\"M2 10h4\" /> <path d=\"M2 14h4\" /> <path d=\"M2 18h4\" /> <path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />","log-in":"<path d=\"m10 17 5-5-5-5\" /> <path d=\"M15 12H3\" /> <path d=\"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4\" />","log-out":"<path d=\"m16 17 5-5-5-5\" /> <path d=\"M21 12H9\" /> <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />","hand":"<path d=\"M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2\" /> <path d=\"M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2\" /> <path d=\"M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8\" /> <path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\" />","laptop":"<path d=\"M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z\" /> <path d=\"M20.054 15.987H3.946\" />","bot":"<path d=\"M12 8V4H8\" /> <rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\" /> <path d=\"M2 14h2\" /> <path d=\"M20 14h2\" /> <path d=\"M15 13v2\" /> <path d=\"M9 13v2\" />","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","plus":"<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />","search":"<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />","printer":"<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\" /> <path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\" /> <rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\" />","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />","leaf":"<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\" /> <path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","x":"<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />","alarm-clock":"<circle cx=\"12\" cy=\"13\" r=\"8\" /> <path d=\"M12 9v4l2 2\" /> <path d=\"M5 3 2 6\" /> <path d=\"m22 6-3-3\" /> <path d=\"M6.38 18.7 4 21\" /> <path d=\"M17.64 18.67 20 21\" />","briefcase":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />","tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />","credit-card":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /> <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" /> <path d=\"M6 14h2\" />","circle":"<circle cx=\"12\" cy=\"12\" r=\"10\" />","download":"<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />","chevron-down":"<path d=\"m6 9 6 6 6-6\" />","chevron-right":"<path d=\"m9 18 6-6-6-6\" />","chevron-left":"<path d=\"m15 18-6-6 6-6\" />","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />","moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" />","trending-up":"<path d=\"M16 7h6v6\" /> <path d=\"m22 7-8.5 8.5-5-5L2 17\" />","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />","fingerprint":"<path d=\"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4\" /> <path d=\"M14 13.12c0 2.38 0 6.38-1 8.88\" /> <path d=\"M17.29 21.02c.12-.6.43-2.3.5-3.02\" /> <path d=\"M2 12a10 10 0 0 1 18-6\" /> <path d=\"M2 16h.01\" /> <path d=\"M21.8 16c.2-2 .131-5.354 0-6\" /> <path d=\"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2\" /> <path d=\"M8.65 22c.21-.66.45-1.32.57-2\" /> <path d=\"M9 6.8a6 6 0 0 1 9 5.2v2\" />","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />","list-checks":"<path d=\"M13 5h8\" /> <path d=\"M13 12h8\" /> <path d=\"M13 19h8\" /> <path d=\"m3 17 2 2 4-4\" /> <path d=\"m3 7 2 2 4-4\" />","scan-line":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M7 12h10\" />","banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M6 12h.01M18 12h.01\" />","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />","arrow-left":"<path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" />","menu":"<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />","ellipsis":"<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"19\" cy=\"12\" r=\"1\" /> <circle cx=\"5\" cy=\"12\" r=\"1\" />","qr-code":"<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\" /> <rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" /> <path d=\"M21 16h-3a2 2 0 0 0-2 2v3\" /> <path d=\"M21 21v.01\" /> <path d=\"M12 7v3a2 2 0 0 1-2 2H7\" /> <path d=\"M3 12h.01\" /> <path d=\"M12 3h.01\" /> <path d=\"M12 16v.01\" /> <path d=\"M16 12h1\" /> <path d=\"M21 12v.01\" /> <path d=\"M12 21v-1\" />","wifi":"<path d=\"M12 20h.01\" /> <path d=\"M2 8.82a15 15 0 0 1 20 0\" /> <path d=\"M5 12.859a10 10 0 0 1 14 0\" /> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\" />","sliders-horizontal":"<path d=\"M10 5H3\" /> <path d=\"M12 19H3\" /> <path d=\"M14 3v4\" /> <path d=\"M16 17v4\" /> <path d=\"M21 12h-9\" /> <path d=\"M21 19h-5\" /> <path d=\"M21 5h-7\" /> <path d=\"M8 10v4\" /> <path d=\"M8 12H3\" />","id-card":"<path d=\"M13 19a4 4 0 0 0-8 0\" /> <path d=\"M16 10h2\" /> <path d=\"M16 14h2\" /> <circle cx=\"9\" cy=\"12\" r=\"3\" /> <rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\" />","user-round-cog":"<path d=\"m14.305 19.53.923-.382\" /> <path d=\"m15.228 16.852-.923-.383\" /> <path d=\"m16.852 15.228-.383-.923\" /> <path d=\"m16.852 20.772-.383.924\" /> <path d=\"m19.148 15.228.383-.923\" /> <path d=\"m19.53 21.696-.382-.924\" /> <path d=\"M2 21a8 8 0 0 1 10.434-7.62\" /> <path d=\"m20.772 16.852.924-.383\" /> <path d=\"m20.772 19.148.924.383\" /> <circle cx=\"10\" cy=\"8\" r=\"5\" /> <circle cx=\"18\" cy=\"18\" r=\"3\" />","calendar-check":"<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"m9 15 2 2 4-4\" />","inbox":"<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11\" />"};
const EMO = {"✅": ["circle-check", "#4338ca"], "⚠": ["triangle-alert", "#b45309"], "❌": ["circle-x", "#be123c"], "✕": ["x", null], "📅": ["calendar-days", null], "📊": ["chart-column", null], "📍": ["map-pin", null], "✏": ["pencil", null], "🔄": ["refresh-cw", null], "📋": ["clipboard-list", null], "🗑": ["trash-2", null], "💰": ["wallet", null], "👤": ["user", null], "⏱": ["timer", null], "⏹": ["log-out", null], "▶": ["log-in", null], "⏳": ["hourglass", null], "📱": ["smartphone", null], "🏢": ["building-2", null], "👥": ["users", null], "💬": ["message-square", null], "🏠": ["house", null], "⚡": ["zap", "#b45309"], "🚨": ["siren", "#be123c"], "🔒": ["lock", null], "📷": ["camera", null], "🏛": ["landmark", null], "🔑": ["key-round", null], "📝": ["notebook-pen", null], "🟢": ["circle", "#4338ca"], "🗓": ["calendar-range", null], "↩": ["log-out", null], "🕐": ["clock", null], "🔔": ["bell", null], "👋": ["hand", "#b45309"], "💻": ["laptop", null], "🤖": ["bot", null], "⚙": ["settings", null], "➕": ["plus", null], "🔍": ["search", null], "🖨": ["printer", null], "👁": ["eye", null], "💡": ["lightbulb", "#b45309"], "🌿": ["leaf", "#4338ca"], "✔": ["check", null], "🔓": ["lock-open", null], "⏰": ["alarm-clock", null], "👔": ["briefcase", null], "🏷": ["tag", null], "🟡": ["circle", "#b45309"], "🔴": ["circle", "#be123c"], "💳": ["credit-card", null]};
const EMO_RX = new RegExp("(" + Object.keys(EMO).join("|") + ")\\uFE0F?", "g");
const EMO_ANY = new RegExp("(" + Object.keys(EMO).join("|") + ")");
const stripEmo = s => s.replace(EMO_RX, "").replace(/^\s+/, "");
function Ic({n, size, sw = 2, style}) {
  const html = ICONS[n]; if (!html) return null;
  return <svg viewBox="0 0 24 24" width={size || "1.15em"} height={size || "1.15em"} fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    style={{display:"inline-block",verticalAlign:"-0.2em",flexShrink:0,...style}} dangerouslySetInnerHTML={{__html: html}}/>;
}
function iconize(str) {
  const parts = []; let last = 0, m, k = 0;
  EMO_RX.lastIndex = 0;
  while ((m = EMO_RX.exec(str))) {
    if (m.index > last) parts.push(str.slice(last, m.index));
    const [name, color] = EMO[m[1]];
    parts.push(<Ic key={k++} n={name} style={{...(color?{color}:{}),...(name==="circle"?{fill:color}:{}),margin:"0 .12em"}}/>);
    last = m.index + m[0].length;
  }
  if (last < str.length) parts.push(str.slice(last));
  return parts;
}
// custom JSX factory: converts emoji inside text children into SVG icons
function __h(type, props, ...kids) {
  if (typeof type === "string") {
    if (kids.length) {
      const plain = type === "option" || type === "title" || type === "textarea";
      kids = kids.map(c => (typeof c === "string" && EMO_ANY.test(c))
        ? (plain ? stripEmo(c) : React.createElement(Fragment, null, ...iconize(c)))
        : c);
    }
    if (props && typeof props.placeholder === "string" && EMO_ANY.test(props.placeholder)) props = {...props, placeholder: stripEmo(props.placeholder)};
  }
  return React.createElement(type, props, ...kids);
}

// ── FONTS & STYLES ─────────────────────────────────────────────────────────
if (typeof document !== "undefined") {
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
  document.head.appendChild(l);
  const s = document.createElement("style");
  s.textContent = `*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
:root{--glass:#ffffff;--edge:#e2e8f0}
html{background:#f4f6f8;color-scheme:light}
body{background:#f4f6f8;color:#0f172a;font-family:'Inter','Segoe UI',system-ui,sans-serif;font-size:15px;line-height:1.5;min-height:100vh;-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","ss01";font-variant-numeric:tabular-nums;letter-spacing:-.005em}
[style*="--glass"]{border:1px solid var(--edge);box-shadow:0 1px 2px rgba(15,23,42,.05),0 6px 20px rgba(15,23,42,.04)}
input,select,textarea,button{font-family:inherit}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:6px}
.noscroll{scrollbar-width:none}.noscroll::-webkit-scrollbar{display:none}
button{transition:transform .12s ease,filter .15s ease,background .15s ease,box-shadow .15s ease}
button:active:not(:disabled){transform:scale(.98)}button:hover:not(:disabled){filter:brightness(.96)}button:disabled{opacity:.6;cursor:not-allowed}
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid #4338ca;outline-offset:2px}
input:focus,select:focus,textarea:focus{border-color:#4338ca!important;box-shadow:0 0 0 3px rgba(67,56,202,.15)}
::placeholder{color:#64748b}
.pg{animation:pageIn .35s cubic-bezier(.2,.8,.2,1) backwards}
.pg>div>*{animation:fadeUp .4s cubic-bezier(.2,.8,.2,1) backwards}
.pg>div>*:nth-child(1){animation-delay:.01s}.pg>div>*:nth-child(2){animation-delay:.05s}.pg>div>*:nth-child(3){animation-delay:.09s}.pg>div>*:nth-child(4){animation-delay:.13s}.pg>div>*:nth-child(5){animation-delay:.17s}.pg>div>*:nth-child(n+6){animation-delay:.2s}
@keyframes pageIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}


@media(min-width:1024px){
 .statgrid{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))!important;gap:12px!important}
 .tile{padding:12px 14px!important;display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center}
 .tile>div:first-child{grid-row:1/4;margin-bottom:0!important}
 .tile p:nth-of-type(2){font-size:24px!important;margin:0!important}
 main input:not([type=checkbox]):not([type=radio]):not([type=file]),main select,main textarea{max-width:480px}
 main input~button,main select~button,main textarea~button{max-width:480px}
 main .pg{padding:0 28px!important}
}

.monthscroll::-webkit-scrollbar{height:12px;width:10px}
.monthscroll::-webkit-scrollbar-thumb{background:#94a3b8;border-radius:8px}
.monthscroll::-webkit-scrollbar-track{background:#e2e8f0;border-radius:8px}
.monthscroll thead th{position:sticky;top:0;z-index:3}
.repgrid{display:grid;grid-template-columns:1fr;gap:10px}
@media(min-width:720px){.repgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1024px){.repgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:1600px){.repgrid{grid-template-columns:repeat(5,minmax(0,1fr))}}

.cardgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;align-items:start}
.cardgrid>*{margin-bottom:0!important}
.fieldgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));column-gap:14px}
.narrowcard{max-width:640px}
.twocol{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:14px;align-items:start}
.twocol>*{margin-top:0!important}
.split{display:grid;grid-template-columns:1fr;gap:14px;align-items:start}
@media(min-width:1100px){.split{grid-template-columns:minmax(0,1.2fr) minmax(340px,1fr)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes slideUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 rgba(67,56,202,.35)}100%{box-shadow:0 0 0 14px rgba(67,56,202,0)}}
@keyframes glow{0%,100%{box-shadow:0 0 0 0 rgba(180,83,9,0)}50%{box-shadow:0 0 0 4px rgba(180,83,9,.18)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}`;
  document.head.appendChild(s);
}

// ── PALETTE ────────────────────────────────────────────────────────────────
const C = {
  g50:"#f8fafc",g100:"#f1f5f9",g200:"#e2e8f0",g300:"#cbd5e1",card:"var(--glass)",
  g900:"#0f172a",g800:"#0f172a",g700:"#4338ca",g600:"#4338ca",g500:"#4f46e5",g400:"#6366f1",
  h9:"#1e1b4b",h8:"#4338ca",h7:"#4f46e5",h6:"#3730a3",h5:"#6366f1",
  white:"#fff",gr900:"#0f172a",gr700:"#334155",gr500:"#475569",gr300:"#94a3b8",
  red:"#be123c",amber:"#b45309",blue:"#1d4ed8",violet:"#6d28d9",indigo:"#4338ca",pink:"#be185d",
};

const LogoMark = ({size=40}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="SmartAi Attendance" style={{display:"block"}}>
    <defs><linearGradient id="lm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1e2982"/><stop offset="1" stopColor="#4f46e5"/></linearGradient></defs>
    <rect width="64" height="64" rx="14" fill="url(#lm)"/>
    <g fill="none" stroke="#fff" strokeWidth="4.4">
      <rect x="10" y="9" width="17" height="17" rx="3"/><rect x="37" y="9" width="17" height="17" rx="3"/><rect x="10" y="33" width="17" height="17" rx="3"/>
    </g>
    <g fill="#fff"><rect x="15.5" y="14.5" width="6" height="6" rx="1.4"/><rect x="42.5" y="14.5" width="6" height="6" rx="1.4"/><rect x="15.5" y="38.5" width="6" height="6" rx="1.4"/>
      <circle cx="45.5" cy="41.5" r="9"/></g>
    <path d="M41 41.5l3.3 3.3 6-6.4" fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    <text x="32" y="60" textAnchor="middle" fontFamily="Poppins,Inter,sans-serif" fontWeight="700" fontSize="8.5" fill="#fff">Smart AI</text>
  </svg>
);

const STATUS_CFG = {
  active:     {label:"Active",     color:"#15803d",bg:"rgba(34,197,94,.14)"},
  on_notice:  {label:"On Notice",  color:"#b45309",bg:"rgba(245,158,11,.14)"},
  relieved:   {label:"Relieved",   color:"#64748b",bg:"#f1f5f9"},
  terminated: {label:"Terminated", color:"#b91c1c",bg:"rgba(239,68,68,.14)"},
  absconded:  {label:"Absconded",  color:"#6d28d9",bg:"rgba(139,92,246,.16)"},
  suspended:  {label:"Suspended",  color:"#c2410c",bg:"rgba(234,88,12,.16)"},
};

const ROLE_CFG = {
  super_admin:  {label:"Super Admin",  color:C.g700},
  org_admin:    {label:"Org Admin",    color:C.violet},
  branch_admin: {label:"Branch Admin", color:C.amber},
  employee:     {label:"Employee",     color:C.blue},
};


// ── DEVICE FINGERPRINTING ─────────────────────────────────────
async function getDeviceFingerprint() {
  const signals = [
    navigator.userAgent,
    navigator.language,
    screen.width + "x" + screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || 0,
    navigator.deviceMemory || 0,
    navigator.platform || "",
  ];
  // Canvas fingerprint
  try {
    const cv = document.createElement("canvas");
    const ctx = cv.getContext("2d");
    ctx.textBaseline = "top";
    ctx.font = "14px Arial";
    ctx.fillText("SmartAi3SL🔒", 2, 2);
    signals.push(cv.toDataURL().slice(-50));
  } catch(e) {}
  // Audio fingerprint
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)();
    const osc = ac.createOscillator();
    const an = ac.createAnalyser();
    osc.connect(an);
    an.connect(ac.destination);
    osc.start(0);
    const data = new Float32Array(an.frequencyBinCount);
    an.getFloatFrequencyData(data);
    signals.push(data[0].toFixed(3));
    osc.stop();
    ac.close();
  } catch(e) {}
  // Hash all signals
  const str = signals.join("|");
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const chr = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  const fp = Math.abs(hash).toString(36) + str.length.toString(36);
  // Store in both localStorage and IndexedDB for cross-browser detection
  try { localStorage.setItem("saa_device_fp", fp); } catch(e) {}
  try {
    const req = indexedDB.open("saa_fp_db", 1);
    req.onupgradeneeded = e => e.target.result.createObjectStore("fp", {keyPath:"k"});
    req.onsuccess = e => {
      const tx = e.target.result.transaction("fp","readwrite");
      tx.objectStore("fp").put({k:"device_fp", v:fp});
    };
  } catch(e) {}
  return fp;
}

async function getStoredFingerprint() {
  // Check localStorage first
  const lsFp = localStorage.getItem("saa_device_fp");
  if (lsFp) return lsFp;
  // Check IndexedDB
  return new Promise(resolve => {
    try {
      const req = indexedDB.open("saa_fp_db", 1);
      req.onsuccess = e => {
        try {
          const tx = e.target.result.transaction("fp","readonly");
          const getReq = tx.objectStore("fp").get("device_fp");
          getReq.onsuccess = () => resolve(getReq.result?.v || null);
          getReq.onerror = () => resolve(null);
        } catch { resolve(null); }
      };
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

// ── API CLIENT ─────────────────────────────────────────────────────────────
const TOKEN_KEY = "saa_token";
const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function api(method, path, body, params) {
  const url = new URL(path, window.location.origin);
  if (params) Object.entries(params).forEach(([k,v]) => v != null && url.searchParams.set(k, v));
  const res = await fetch(url.toString(), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (res.status === 401) { clearToken(); window.location.reload(); return; }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

const GET  = (path, params) => api("GET",   path, null, params);
const POST = (path, body)   => api("POST",  path, body);
const PATCH= (path, body)   => api("PATCH", path, body);
const DEL  = (path)         => api("DELETE", path);

// ── UTILS ──────────────────────────────────────────────────────────────────
const fmt   = n => `₹${Number(n).toLocaleString("en-IN",{maximumFractionDigits:0})}`;
const today = () => new Date().toLocaleDateString("en-CA", {timeZone:"Asia/Kolkata"});
const nowT  = () => new Date().toLocaleTimeString("en-GB", {timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"});
const toM   = t => { if(!t) return 0; const str=String(t).slice(0,5); const[h,m]=str.split(":").map(Number); return h*60+m; };
const pad   = n => String(n).padStart(2,"0");
// last day of month as YYYY-MM-DD (toISOString() shifts it back a day in IST — that made the 30th/31st show Absent)
const lastDay = (y,m) => `${y}-${pad(m)}-${pad(new Date(Date.UTC(y,m,0)).getUTCDate())}`;
const fmtD  = ds => { const c=ds?String(ds).split("T")[0]:""; if(!c)return"—"; return new Date(c+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",weekday:"short"}); };
const isMobile = () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
const fmtDF = ds => { const c=ds?String(ds).split("T")[0]:""; if(!c)return"—"; return new Date(c+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}); };

function shiftMins(sh) { if(!sh)return 480; const s=toM(sh.start_time||sh.start),e=toM(sh.end_time||sh.end); return(e>s?e-s:1440-s+e)-(sh.break_mins||sh.breakMins||0); }
function lateM(scan, start) { let d=toM(scan)-toM(start); if(d<-720)d+=1440; return d; }
function geoDist(la1,ln1,la2,ln2) { const R=6371000,r=x=>x*Math.PI/180,dL=r(la2-la1),dN=r(ln2-ln1); const a=Math.sin(dL/2)**2+Math.cos(r(la1))*Math.cos(r(la2))*Math.sin(dN/2)**2; return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)); }

// ── QR CANVAS ──────────────────────────────────────────────────────────────
function QRCanvas({data:qd, size=200}) {
  const ref = useRef(null);
  useEffect(() => {
    if(!ref.current) return;
    const cv=ref.current, ctx=cv.getContext("2d");
    cv.width=size; cv.height=size;
    let h=5381; for(let i=0;i<qd.length;i++) h=((h<<5)+h)^qd.charCodeAt(i); h=Math.abs(h);
    const M=29, cs=size/M;
    ctx.fillStyle="#fff"; ctx.fillRect(0,0,size,size);
    const dm=(x,y)=>{ctx.fillStyle=C.g800;ctx.fillRect(x*cs,y*cs,7*cs,7*cs);ctx.fillStyle="#fff";ctx.fillRect((x+1)*cs,(y+1)*cs,5*cs,5*cs);ctx.fillStyle=C.g600;ctx.fillRect((x+2)*cs,(y+2)*cs,3*cs,3*cs);};
    dm(0,0); dm(M-7,0); dm(0,M-7);
    for(let r=0;r<M;r++) for(let c=0;c<M;c++) {
      const iM=(r<8&&c<8)||(r<8&&c>=M-8)||(r>=M-8&&c<8);
      if(!iM){const b=(h>>((r*M+c)%29))&1,b2=((h*31^(r*17+c*7))>>((r+c)%19))&1;if(b||b2){ctx.fillStyle=C.g700;ctx.fillRect(c*cs+.5,r*cs+.5,cs-1,cs-1);}}
    }
    ctx.fillStyle="#fff"; ctx.fillRect(size/2-16,size/2-16,32,32);
    ctx.fillStyle=C.g600; ctx.font=`bold ${Math.floor(cs*1.6)}px sans-serif`;
    ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("📍",size/2,size/2+1);
  },[qd,size]);
  return <canvas ref={ref} style={{borderRadius:10,display:"block"}}/>;
}

// ── QR SCANNER ─────────────────────────────────────────────────────────────
function QRScanner({onScan, onClose, branches, user}) {
  useEffect(()=>{
    if(!branches||branches.length===0){
      alert("Branch data not loaded. Please try again.");
      onClose(); return;
    }
    const userBranch = branches.find(b=>b.id===user?.branch_id);
    if(userBranch) {
      onScan({branchId:userBranch.id, token:"SMARTAI_V4", app:"3SL"});
    } else {
      alert("No branch assigned to your account. Contact your Org Admin.");
      onClose();
    }
  },[branches]);
  return null;
}

// ── LOADING & ERROR ────────────────────────────────────────────────────────
function Spinner() {
  return <div style={{display:"flex",justifyContent:"center",padding:60}}><div style={{width:32,height:32,border:`3px solid ${C.g100}`,borderTopColor:C.g600,borderRadius:"50%",animation:"spin .7s linear infinite"}}/></div>;
}
function Err({msg,onRetry}) {
  return <div style={{padding:40,textAlign:"center"}}><p style={{fontSize:36,marginBottom:12}}>⚠️</p><p style={{color:C.red,fontSize:15,marginBottom:16}}>{msg}</p>{onRetry&&<button style={{...S.btn,width:"auto",padding:"10px 24px"}} onClick={onRetry}>Retry</button>}</div>;
}
function Empty({icon,msg}) {
  return <div style={{textAlign:"center",padding:"50px 20px"}}><p style={{fontSize:42,marginBottom:12}}>{icon}</p><p style={{color:C.gr500,fontSize:15}}>{msg}</p></div>;
}


// ── GLASS UI KIT ──────────────────────────────────────────────────────────
const TONES = {
  emerald:["#4338ca"], amber:["#b45309"], rose:["#be123c"], violet:["#6d28d9"], sky:["#0369a1"], teal:["#3730a3"],
};
function Tile({label, value, sub, tone="emerald", icon, onClick}) {
  const c = (TONES[tone]||TONES.emerald)[0];
  return(
    <div className="tile" onClick={onClick} style={{background:`linear-gradient(150deg,${c}12,#ffffff 70%)`,border:`1px solid ${c}30`,borderRadius:16,padding:"14px 16px",boxShadow:"0 1px 2px rgba(15,23,42,.05)",cursor:onClick?"pointer":"default"}}>
      {icon&&<div style={{width:36,height:36,borderRadius:10,background:`${c}18`,color:c,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,fontSize:18}}><Ic n={icon}/></div>}
      <p style={{color:"#475569",fontSize:12.5,fontWeight:600,letterSpacing:.3,textTransform:"uppercase"}}>{label}</p>
      <p style={{color:"#0f172a",fontSize:28,fontWeight:700,margin:"2px 0 0",lineHeight:1.15,letterSpacing:"-.5px"}}>{value}</p>
      {sub&&<p style={{color:c,fontSize:13,fontWeight:600,marginTop:3}}>{sub}</p>}
    </div>
  );
}
function Avatar({name, size=40}) {
  const ini=(name||"?").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
  const hue=[152,172,190,262,32,340,210][(name||"").length%7];
  return <div style={{width:size,height:size,minWidth:size,borderRadius:size*0.34,background:`linear-gradient(135deg,hsl(${hue} 72% 42%),hsl(${(hue+34)%360} 78% 52%))`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:size*0.38,boxShadow:`0 6px 16px hsl(${hue} 72% 30% / .5), inset 0 1px 0 rgba(255,255,255,.3)`}}>{ini}</div>;
}
function GroupTabs({items, page, setPage}) {
  if(!items||items.length<2) return null;
  return(
    <div className="noscroll" style={{display:"flex",gap:6,margin:"10px 16px 4px",padding:4,overflowX:"auto",borderRadius:999,background:"linear-gradient(135deg,rgba(67,56,202,.16),rgba(14,116,144,.12))",backdropFilter:"blur(14px) saturate(170%)",WebkitBackdropFilter:"blur(14px) saturate(170%)",border:"1px solid rgba(255,255,255,.75)",boxShadow:"0 4px 18px rgba(15,23,42,.08), inset 0 1px 0 rgba(255,255,255,.9)"}}>
      {items.map(it=>{const on=page===it.k; return(
        <button key={it.k} onClick={()=>setPage(it.k)} style={{display:"flex",alignItems:"center",gap:6,whiteSpace:"nowrap",padding:"7px 14px",minHeight:36,borderRadius:999,fontWeight:700,fontSize:12.5,cursor:"pointer",...(on?{background:"linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,.55))",backdropFilter:"blur(10px)",WebkitBackdropFilter:"blur(10px)",border:"1px solid rgba(67,56,202,.45)",color:"#312e81",boxShadow:"0 4px 14px rgba(67,56,202,.22), inset 0 1px 0 #fff"}:{background:"transparent",border:"1px solid transparent",color:"#334155"})}}>
          <Ic n={it.ic} size={15}/>{it.l}
        </button>);})}
    </div>
  );
}
function GlassBottomNav({groups, activeGroup, onPick}) {
  return(
    <div style={{position:"fixed",left:"50%",transform:"translateX(-50%)",bottom:12,width:"calc(100% - 24px)",maxWidth:456,zIndex:20,display:"flex",padding:6,gap:4,borderRadius:28,background:"#000",backdropFilter:"blur(26px) saturate(180%)",WebkitBackdropFilter:"blur(26px) saturate(180%)",border:"1px solid rgba(255,255,255,.16)",boxShadow:"0 16px 44px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.12)"}}>
      {groups.map(g=>{const on=g.id===activeGroup; return(
        <button key={g.id} onClick={()=>onPick(g)} aria-label={g.label} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"9px 2px 8px",minHeight:52,border:"none",borderRadius:22,cursor:"pointer",background:on?"#4f46e5":"transparent",color:on?"#ffffff":"#d1d5db",fontWeight:on?800:600,fontSize:11.5,boxShadow:on?"0 8px 20px rgba(79,70,229,.3)":"none"}}>
          <Ic n={g.ic} size={21} sw={on?2.3:1.9}/><span>{g.label}</span>
        </button>);})}
    </div>
  );
}
function PageTitle({icon, title, sub, right}) {
  return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,marginBottom:16}}>
      <div style={{display:"flex",alignItems:"center",gap:12,minWidth:0}}>
        {icon&&<div style={{width:42,height:42,borderRadius:14,background:"linear-gradient(135deg,rgba(129,140,248,.35),rgba(99,102,241,.25))",border:"1px solid rgba(129,140,248,.4)",display:"flex",alignItems:"center",justifyContent:"center",color:"#3730a3",fontSize:20}}><Ic n={icon}/></div>}
        <div style={{minWidth:0}}><h2 style={{color:"#0f172a",fontSize:22,fontWeight:700,fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",letterSpacing:"-.3px"}}>{title}</h2>{sub&&<p style={{color:"#475569",fontSize:12.5,marginTop:1}}>{sub}</p>}</div>
      </div>{right}
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    try { const u=localStorage.getItem("saa_user"); return u?JSON.parse(u):null; } catch { return null; }
  });
  const [page, setPage] = useState(()=>{try{const u=JSON.parse(localStorage.getItem("saa_user")||"null");return u&&u.role==="super_admin"&&!localStorage.getItem("saa_default_org")?"sa_orgs":"home";}catch{return "home";}});
  const [toast, setToast] = useState(null);
  const [activeOrgId, setActiveOrgId] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem("saa_user") || "null");
      if (!u) return null;
      if (u.role === "super_admin") return localStorage.getItem("saa_default_org") || null;
      return u.org_id || null;
    } catch { return null; }
  });

  const notify = (msg, type="success") => { setToast({msg,type}); setTimeout(()=>setToast(null),3500); };

  // coming from Smart ERP: log in with its one-time code before showing anything
  const [erpBusy, setErpBusy] = useState(erpPending);
  const [erpErr, setErpErr] = useState("");
  useEffect(() => {
    if(!erpPending) return;
    let live = true;
    erpLogin().then(d => {
      if(!live) return;
      if(d.token) login(d.user, d.token);
      else { logout(); setErpErr(d.error||"Could not log in from Smart ERP."); } // never leave someone else's login open
      setErpBusy(false);
    });
    return () => { live = false; };
  }, []);

  const login = (u, token) => {
    setToken(token);
    localStorage.setItem("saa_user", JSON.stringify(u));
    setUser(u);
    if(u.role==="super_admin"){
      let d=null; try{d=localStorage.getItem("saa_default_org");}catch{}
      setActiveOrgId(d||u.org_id); setPage(d?"adm_home":"sa_orgs");
    } else setActiveOrgId(u.org_id);
    if(u.role==="super_admin") {}
    else if(u.role==="employee") setPage("home");
    else setPage("adm_home");
    // Register push notifications
    registerPush(u.id);
  };

  const logout = () => {
    clearToken();
    localStorage.removeItem("saa_user");
    setUser(null); setPage("home");
  };

  if(erpBusy) return <div role="status" style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#1e2982",color:"#fff",fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",fontSize:16}}>Opening Attendance…</div>;
  if(!user || !getToken()) return <LoginScreen onLogin={login} error={erpErr}/>;

  return(
    <div style={{fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",minHeight:"100vh"}}>
      {toast && <Toast {...toast}/>}
      {user.role==="employee"
        ? <EmpApp user={user} notify={notify} page={page} setPage={setPage} onLogout={logout}/>
        : <AdminApp user={user} notify={notify} page={page} setPage={setPage} activeOrgId={activeOrgId} setActiveOrgId={setActiveOrgId} onLogout={logout}/>}
    </div>
  );
}

// Shown only when this tab was opened from Smart ERP
function ErpBack({full}) {
  const home = erpHome(); if(!home) return null;
  return <a href={home} aria-label="Back to Smart ERP" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minHeight:full?48:40,width:full?"100%":"auto",marginTop:full?12:0,boxSizing:"border-box",padding:"0 14px",borderRadius:12,background:"#B8F53D",color:"#0C1512",fontWeight:700,fontSize:14,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>← Smart ERP</a>;
}

// ── LOGIN ──────────────────────────────────────────────────────────────────
function LoginScreen({onLogin, error}) {
  const [ph,setPh]=useState(""), [pw,setPw]=useState(""), [err,setErr]=useState(error||""), [loading,setLoading]=useState(false);
  const go = async () => {
    setLoading(true); setErr("");
    try {
      const res = await POST("/api/auth/login", {phone:ph, password:pw});
      onLogin(res.user, res.token);
    } catch(e) { setErr(e.message); setLoading(false); }
  };
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#1e2982 0%,#3730a3 55%,#4f46e5 100%)",paddingTop:"env(safe-area-inset-top, 0px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{width:"100%",maxWidth:400,animation:"fadeUp .5s ease"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{margin:"0 auto 14px",width:72,height:72,borderRadius:20,overflow:"hidden",boxShadow:"0 10px 30px rgba(0,0,0,.3)"}}><LogoMark size={72}/></div>
          <h1 style={{color:C.white,fontSize:26,fontWeight:700,fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",letterSpacing:"-0.5px",margin:"0 0 4px"}}>SmartAi Attendance</h1>
          <p style={{color:"rgba(255,255,255,0.55)",fontSize:12,fontWeight:600,letterSpacing:0.5}}>by 3SL Media Labs</p>
        </div>
        <div style={{background:C.card,borderRadius:26,padding:28,border:`1px solid ${C.g200}`,boxShadow:"0 28px 72px rgba(0,0,0,0.55)"}}>
          <h2 style={{color:C.g800,fontSize:20,fontWeight:700,marginBottom:18}}>Sign in</h2>
          <label style={S.label}>Phone number</label>
          <input style={S.input} type="tel" placeholder="9876543210" value={ph} onChange={e=>setPh(e.target.value)}/>
          <label style={S.label}>Password</label>
          <input style={S.input} type="password" placeholder="••••••••" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()}/>
          {err&&<p style={{color:C.red,fontSize:13,marginBottom:8}}>⚠ {err}</p>}
          <button style={S.btn} onClick={go} disabled={loading}>
            {loading?<span style={{display:"inline-block",width:16,height:16,border:"2px solid rgba(255,255,255,.4)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>:"Sign In →"}
          </button>
          <ErpBack full/>
        </div>
      </div>
    </div>
  );
}

// ── EMPLOYEE APP ───────────────────────────────────────────────────────────
function EmpApp({user, notify, page, setPage, onLogout, embedded}) {
  const [branches, setBranches] = useState([]);
  const [todayAtt, setTodayAtt] = useState(null);
  const [pending, setPending] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [proxy, setProxy] = useState(null);
  const [selfieOpen, setSelfieOpen] = useState(false);
  const term = getTerm();
  const termOK = !!(user.kiosk_ok && term && String(term.branch_id)===String(user.branch_id));
  const [proxyList, setProxyList] = useState([]);
  const loadProxy = () => GET("/api/attendance/proxy-list").then(r=>setProxyList(Array.isArray(r)?r:[])).catch(()=>{});
  useEffect(()=>{ loadProxy(); },[todayAtt?.open?.id]);
  const [loading, setLoading] = useState(true);
  const remindedRef = useRef({});

  const load = useCallback(async () => {
    try {
      const [br, att, pend] = await Promise.all([
        GET("/api/branches"),
        GET("/api/attendance", {date: today(), employee_id: user.id}),
        GET("/api/attendance/pending-checkout").catch(()=>({record:null})),
      ]);
      setBranches((br||[]).filter(b=>!b.org_id||b.org_id===user.org_id));
      setPending(pend||{record:null});
      const rows = (att||[]).filter(r=>r.check_in_time).sort((a,b)=>(a.slot||1)-(b.slot||1));
      const open = rows.find(r=>!r.check_out_time) || null;
      const last = rows[rows.length-1] || null;
      const status = open ? "in" : rows.length===0 ? "out" : rows.length>=2 ? "done" : "between";
      setTodayAtt({rows, open, status, cin: open||rows[0]||null, cout: open ? null : (last?.check_out_time ? last : null)});
    } catch(e) { notify(e.message,"error"); }
    finally { setLoading(false); }
  },[user.id]);

  useEffect(()=>{ load(); },[load]);
  useEffect(()=>{ const t=setInterval(load,60000); const v=()=>{ if(!document.hidden) load(); }; document.addEventListener("visibilitychange",v); return ()=>{clearInterval(t);document.removeEventListener("visibilitychange",v);}; },[load]);

  // reminder 15 min before shift end (in-app toast + system notification when allowed)
  useEffect(()=>{
    const o = todayAtt?.open;
    if(!o || !o.shift_end) return;
    const endM = toM(String(o.shift_end).slice(0,5));
    const fire = () => {
      if(remindedRef.current[o.id]) return;
      remindedRef.current[o.id] = true;
      const msg = "Your shift is ending soon — remember to check out. A missed check-out is penalised.";
      notify(msg, "warn");
      try { if("Notification" in window && Notification.permission==="granted") new Notification("Check-out reminder", {body: msg, icon: "/icon-192.png"}); } catch(e) {}
    };
    const tick = () => { const left = endM - toM(nowT()); if(left <= 15 && left >= -60) fire(); };
    tick();
    const t = setInterval(tick, 30000);
    return ()=>clearInterval(t);
  },[todayAtt?.open?.id]);

  const askNotifyPermission = () => { try { if("Notification" in window && Notification.permission==="default") Notification.requestPermission(); } catch(e) {} };

  const handleScan = (qd) => {
    setShowScanner(false);
    const scBr = branches.find(b=>b.id===qd.branchId);
    if(!scBr) { notify("Branch not found", "error"); return; }
    if(proxy) { /* marking for a colleague: their own flags do not apply */ } else if(todayAtt?.status==="in" && (pending?.is_field || user.is_field || /deliver/i.test(user.designation||""))) { fieldCheckout(); return; }
    if(!proxy && pending?.record) { notify("Resolve your pending check-out first", "error"); return; }
    if(!proxy && todayAtt?.status==="done") { notify("Both shifts complete for today", "error"); return; }
    notify("📍 Checking your location…", "info");
    if(navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const dist = geoDist(pos.coords.latitude,pos.coords.longitude,scBr.lat,scBr.lng);
          if(dist > (scBr.radius || 200)) {
            notify(`❌ You are ${Math.round(dist)}m away. Must be within ${scBr.radius||200}m of ${scBr.name}`, "error");
            return;
          }
          processAtt(qd.branchId, pos.coords);
        },
        (geoErr) => {
          notify(geoErr.code===1 ? "⚠ Location permission denied — marking without geo verification" : "⚠ GPS unavailable — marking without geo verification", "warn");
          processAtt(qd.branchId, null);
        },
        {timeout:10000, enableHighAccuracy:true, maximumAge:0}
      );
    } else { notify("⚠ GPS not supported — marking anyway", "warn"); processAtt(qd.branchId, null); }
  };

  const processAtt = async (branchId, coords) => {
    try {
      const isOpen = proxy ? proxy.open : !!todayAtt?.open;
      const px = proxy ? {for_employee_id:proxy.id} : {};
      if(!isOpen) {
        askNotifyPermission();
        const fp = proxy ? null : await getDeviceFingerprint();
        const res = await POST("/api/attendance/checkin", {branch_id:branchId, geo_lat:coords?.latitude, geo_lng:coords?.longitude, geo_verified:!!coords, device_fp:fp, ...px});
        if(res.blocked) { notify(res.error, "error"); load(); return; }
        if(res.needsApproval) notify(`${res.lateMins}m late — approval sent ⏳`,"warn");
        else if(res.isLate) notify(`Checked in ${res.lateMins}m late ⚠`,"warn");
        else notify(`✅ Checked in at ${nowT()} — Shift ${res.slot||1}`);
      } else {
        const res = await POST("/api/attendance/checkout", {branch_id:branchId, geo_lat:coords?.latitude, geo_lng:coords?.longitude, geo_verified:!!coords, ...px});
        const h=Math.floor((res.worked_mins||0)/60), m=(res.worked_mins||0)%60;
        if(res.capped) notify(`⚠ ${res.message||"Hours capped"}`,"warn");
        else notify(`✅ Checked out at ${nowT()} — ${h}h ${m}m`);
      }
      setProxy(null); loadProxy();
      load();
    } catch(e) { notify(e.message,"error"); }
  };

  // field staff: check out from anywhere (no QR / geo-fence)
  const fieldCheckout = () => {
    const go = async (coords) => {
      try {
        const res = await POST("/api/attendance/checkout", {geo_lat:coords?.latitude, geo_lng:coords?.longitude, geo_verified:!!coords});
        const h=Math.floor((res.worked_mins||0)/60), m=(res.worked_mins||0)%60;
        notify(`✅ Checked out at ${nowT()} — ${h}h ${m}m`); load();
      } catch(e) { notify(e.message,"error"); }
    };
    if(navigator.geolocation) navigator.geolocation.getCurrentPosition(p=>go(p.coords),()=>go(null),{timeout:6000,maximumAge:60000});
    else go(null);
  };

  const doBreak = async (action) => {
    try { await POST("/api/attendance/break",{action}); notify(action==="start"?"Break started":"Break ended"); load(); }
    catch(e) { notify(e.message,"error"); }
  };

  const requestMissed = async (record_id, time, reason) => {
    try { await POST("/api/attendance/missed-checkout",{record_id,time,reason}); notify("Request sent to your manager ✓"); load(); }
    catch(e) { notify(e.message,"error"); }
  };

  const myBranch = branches.find(b=>b.id===user.branch_id);
    const empGroups=[
    {id:"home",label:"Home",ic:"house",items:[{k:"home",l:"Home",ic:"house"}]},
    {id:"attendance",label:"Attendance",ic:"calendar-check",items:[{k:"history",l:"History",ic:"clipboard-list"},{k:"calendar",l:"Calendar",ic:"calendar-days"},{k:"shifts",l:"Shifts",ic:"clock"}]},
    {id:"pay",label:"Pay",ic:"wallet",items:[{k:"salary",l:"Salary",ic:"banknote"},{k:"advances",l:"Advances",ic:"credit-card"}]},
    {id:"docs",label:"Docs",ic:"file-text",items:[{k:"documents",l:"Documents",ic:"file-text"},{k:"contracts",l:"Contracts",ic:"briefcase"}]},
    {id:"me",label:"Profile",ic:"user",items:[{k:"profile",l:"Profile",ic:"user"}]},
  ];
  const empCur = empGroups.find(g=>g.items.some(i=>i.k===page)) || empGroups[0];
  const pages={
    home: <><EmpHome user={user} branch={myBranch} todayAtt={todayAtt} pending={pending} loading={loading}
            onScan={()=>{setProxy(null);setShowScanner(true);}} onFieldCheckout={fieldCheckout} onBreak={doBreak} onRequestMissed={requestMissed}/>
          {termOK&&<div style={{margin:"0 20px 16px",background:"#eef2ff",border:"1px solid #c7d2fe",borderRadius:16,padding:14}}>
            <p style={{fontWeight:700,fontSize:15,color:"#312e81",marginBottom:2}}>Store computer</p>
            <p style={{fontSize:12.5,color:"#312e81",marginBottom:10}}>Mark your attendance here with a selfie.</p>
            <button style={{...S.btn,marginTop:0}} onClick={()=>setSelfieOpen(true)}>📷 {todayAtt?.open?"Check out":"Check in"} with selfie</button>
          </div>}
          {proxyList.length>0&&<div style={{margin:"0 20px 20px",background:"#fff",border:"1px solid #e2e8f0",borderRadius:16,padding:14}}>
            <p style={{fontWeight:700,fontSize:15,color:"#0f172a",marginBottom:2}}>Mark for a colleague</p>
            <p style={{fontSize:12.5,color:"#475569",marginBottom:10}}>For teammates without a phone. You must be at the store.</p>
            <div style={{display:"grid",gap:8}}>{proxyList.map(p=>(
              <button key={p.id} onClick={()=>{setProxy(p);setShowScanner(true);}} style={{display:"flex",alignItems:"center",gap:10,minHeight:48,padding:"6px 10px",borderRadius:12,border:"1px solid #cbd5e1",background:"#f8fafc",cursor:"pointer",textAlign:"left"}}>
                <GenderAvatar g={p.gender} size={34} photo={p.photo}/>
                <span style={{flex:1,fontWeight:700,fontSize:14,color:"#0f172a"}}>{p.name}<br/><span style={{fontWeight:500,fontSize:12,color:"#475569"}}>{p.designation||""}</span></span>
                <span style={{fontWeight:700,fontSize:13,color:p.open?"#b91c1c":"#4338ca"}}>{p.open?"Check out":"Check in"}</span>
              </button>))}</div>
          </div>}</>,
    shifts: <EmpShifts user={user} notify={notify}/>,
    history: <EmpHistory user={user} notify={notify}/>,
    salary: <EmpSalary user={user} notify={notify}/>,
    profile: <EmpProfile user={user} notify={notify}/>,
    documents: <EmpDocuments user={user} notify={notify}/>,
    contracts: <EmpContracts user={user} notify={notify}/>,
    advances: <EmpAdvances user={user} notify={notify}/>,
    calendar: <AttendanceCalendar user={user} notify={notify} isAdmin={false} activeOrgId={user.org_id}/>,
  };
  const lastIn = useRef({});
  lastIn.current[empCur.id] = page;
  const pickGroup = g => setPage(g.items.some(i=>i.k===lastIn.current[g.id]) ? lastIn.current[g.id] : g.items[0].k);
  const body = (
    <>
      <AgreementGate user={user} notify={notify}/>
      {selfieOpen&&<SelfieMark term={term} branchId={user.branch_id} isOpen={!!todayAtt?.open} notify={notify} onClose={()=>setSelfieOpen(false)} onDone={()=>{setSelfieOpen(false);load();}}/>}
      {showScanner&&<QRScanner onScan={handleScan} onClose={()=>{setShowScanner(false);setProxy(null);}} branches={branches} user={user}/>}
      <GroupTabs items={empCur.items} page={page} setPage={setPage}/>
      <div style={{flex:1,overflowY:"auto",paddingBottom:100}}><div key={page} className="pg" style={{maxWidth:760,margin:"0 auto"}}>{pages[page]||pages.home}</div></div>
      <GlassBottomNav groups={empGroups} activeGroup={empCur.id} onPick={pickGroup}/>
    </>
  );
  if(embedded) return body;
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100vh",maxWidth:880,margin:"0 auto"}}>
      <TopBar user={user} onLogout={onLogout}/>
      {body}
    </div>
  );
}


function EmpHome({user, branch, todayAtt, pending, loading, onScan, onFieldCheckout, onBreak, onRequestMissed}) {
  const sc = STATUS_CFG[user.status||"active"]||STATUS_CFG.active;
  const rows = todayAtt?.rows || [];
  const open = todayAtt?.open || null;
  const status = todayAtt?.status || "out";
  const isField = !!(pending?.is_field || user.is_field || /deliver/i.test(user.designation||""));
  const blocked = !!pending?.record;
  const [stats, setStats] = useState(null);
  const [, setTick] = useState(0);
  const [mTime, setMTime] = useState("");
  const [mReason, setMReason] = useState("");
  const [myPhoto, setMyPhoto] = useState(user.photo||null);
  const [showPhoto, setShowPhoto] = useState(false);
  useEffect(()=>{ const t=setInterval(()=>setTick(x=>x+1),30000); return ()=>clearInterval(t); },[]);
  useEffect(()=>{ if(pending?.record) setMTime(String(pending.record.shift_end||"18:00").slice(0,5)); },[pending?.record?.id]);

  useEffect(()=>{
    const n=new Date();
    GET("/api/my-salary",{year:n.getFullYear(),month:n.getMonth()+1}).then(r=>setStats(r)).catch(()=>{});
  },[user.id, rows.length, status, blocked]);

  const hhmm = t => t ? String(t).slice(0,5) : "—";
  const firstIn = rows[0]?.check_in_time, lastOut = [...rows].reverse().find(r=>r.check_out_time)?.check_out_time;
  const workedTotal = rows.reduce((a,r)=>a+(r.worked_mins!=null ? Number(r.worked_mins) : (r.check_out_time ? Math.max(0,toM(r.check_out_time)-toM(r.check_in_time)) : 0)),0);
  const openMins = open ? Math.max(0, toM(nowT()) - toM(open.check_in_time)) : 0;
  const breakSince = open?.break_start ? String(open.break_start).slice(0,5) : null;
  const breakMinsNow = breakSince ? Math.max(0, toM(nowT()) - toM(breakSince)) : 0;
  const leftMins = open?.shift_end ? toM(String(open.shift_end).slice(0,5)) - toM(nowT()) : null;
  const forgot = open && (openMins >= 600 || (leftMins!=null && leftMins < -60));
  const nearEnd = open && leftMins!=null && leftMins <= 15 && leftMins >= -60;
  const hr = new Date().getHours();
  const greet = hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  const btn = blocked
    ? {t:"Check-in locked", s:"Get your pending check-out approved first", ic:"lock", g:"#e2e8f0", dark:true}
    : {
      out:{t:"Scan to Check In", s:"Scan the store QR · geo-fenced", ic:"log-in", g:"#4338ca"},
      in: isField
        ? {t:"Check Out", s:"Field staff · from anywhere", ic:"log-out", g:"#b91c1c"}
        : {t:"Scan to Check Out", s:"Scan the store QR to finish", ic:"log-out", g:"#b91c1c"},
      between:{t:"Scan to Check In — Shift 2", s:"Split shift", ic:"log-in", g:"#4338ca"},
      done:{t:"Day complete", s:"Both shifts recorded", ic:"circle-check", g:"#e2e8f0", dark:true},
    }[status];
  const act = () => (status==="in" && isField) ? onFieldCheckout() : onScan();
  const disabled = blocked || status==="done" || loading;
  const adds = (stats?.adjustments||[]).filter(a=>["bonus","overtime"].includes(a.type));
  const cuts = (stats?.adjustments||[]).filter(a=>!["bonus","overtime"].includes(a.type));

  return(
    <div style={{padding:20}}>
      <div style={{background:"linear-gradient(135deg,#1e2982,#4338ca 62%,#4f46e5)",borderRadius:20,padding:22,marginBottom:16,position:"relative",overflow:"hidden",boxShadow:"0 10px 30px rgba(0,0,0,.18)"}}>
        <div style={{position:"absolute",top:-50,right:-40,width:190,height:190,background:"radial-gradient(circle,rgba(99,102,241,.35),transparent 70%)",borderRadius:"50%"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",position:"relative"}}>
          <div>
            <p style={{color:"rgba(255,255,255,.75)",fontSize:13,fontWeight:500}}>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</p>
            <div style={{display:"flex",alignItems:"center",gap:10,margin:"4px 0 4px"}}><GenderAvatar g={user.gender} size={46} photo={myPhoto}/><h2 style={{color:"#fff",fontSize:24,fontWeight:700,letterSpacing:"-.3px"}}>{greet}, {user.name?.split(" ")[0]}</h2></div>
            <p style={{color:"rgba(255,255,255,.8)",fontSize:13.5}}>{user.designation} · {branch?.name||user.branch_name}{isField?" · Field staff":""} · <button onClick={()=>setShowPhoto(v=>!v)} style={{background:"none",border:"none",color:"#a5b4fc",fontWeight:700,cursor:"pointer",fontSize:13.5,padding:0}}>{myPhoto?"Change photo":"Add photo"}</button></p>
            {showPhoto&&<div style={{marginTop:10,background:"rgba(255,255,255,.95)",borderRadius:12,padding:10}}><PhotoPicker empId={user.id} photo={myPhoto} g={user.gender} size={44} onDone={d=>{setMyPhoto(d);setShowPhoto(false);}} notify={()=>{}}/></div>}
          </div>
          <span style={{background:"#eef2ff",color:"#312e81",fontSize:12,padding:"4px 11px",borderRadius:20,fontWeight:700}}>{sc.label}</span>
        </div>
        {open&&leftMins!=null&&<p style={{position:"relative",color:leftMins>0?"#a7f3d2":"#fecaca",fontSize:14,fontWeight:700,marginTop:14}}>{leftMins>0?`Shift ends in ${Math.floor(leftMins/60)}h ${leftMins%60}m`:`Shift ended ${Math.abs(leftMins)} min ago — please check out`}</p>}
      </div>

      {blocked&&(
        <div style={{background:"#fff1f2",border:"1px solid #fecdd3",borderRadius:16,padding:16,marginBottom:14}}>
          <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:8}}>
            <span style={{color:"#be123c",fontSize:22,display:"flex"}}><Ic n="siren"/></span>
            <div><p style={{color:"#9f1239",fontWeight:700,fontSize:15}}>You didn't check out on {pending.record.date}</p>
            <p style={{color:"#475569",fontSize:13}}>Check-in is locked until your manager approves a check-out time. A ₹{pending.penalty} penalty will be deducted from salary.</p></div>
          </div>
          {pending.request?.status==="pending"
            ? <p style={{color:"#92400e",background:"#fffbeb",border:"1px solid #92400e",borderRadius:12,padding:"10px 12px",fontSize:13.5,fontWeight:600}}>Waiting for manager approval — requested {pending.request.requested_time}</p>
            : <>
                {pending.request?.status==="rejected"&&<p style={{color:"#be123c",fontSize:13,fontWeight:600,marginBottom:8}}>Your last request was rejected. Submit the correct time.</p>}
                <label style={S.label}>What time did you leave?</label>
                <input type="time" style={S.input} value={mTime} onChange={e=>setMTime(e.target.value)}/>
                <label style={S.label}>Reason</label>
                <input style={S.input} placeholder="e.g. phone battery died" value={mReason} onChange={e=>setMReason(e.target.value)}/>
                <button style={S.btn} onClick={()=>onRequestMissed(pending.record.id,mTime,mReason)}>Request manager approval</button>
              </>}
        </div>
      )}

      {forgot&&!blocked&&(
        <div style={{display:"flex",gap:10,alignItems:"center",background:"#fffbeb",border:"1px solid #92400e",borderRadius:16,padding:"12px 14px",marginBottom:14}}>
          <span style={{color:"#b45309",fontSize:22,display:"flex"}}><Ic n="alarm-clock"/></span>
          <div><p style={{color:"#92400e",fontWeight:700,fontSize:14}}>Still checked in</p><p style={{color:"#475569",fontSize:13}}>Open for {Math.floor(openMins/60)}h {openMins%60}m. Check out now — a missed check-out costs ₹{pending?.penalty||50}.</p></div>
        </div>
      )}
      {nearEnd&&!forgot&&(
        <div style={{display:"flex",gap:10,alignItems:"center",background:"#eef2ff",border:"1px solid #a7f3d1",borderRadius:16,padding:"12px 14px",marginBottom:14}}>
          <span style={{color:"#4338ca",fontSize:22,display:"flex"}}><Ic n="bell"/></span>
          <p style={{color:"#312e81",fontWeight:600,fontSize:14}}>Shift ending soon — remember to check out.</p>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
        <Tile label="Check in" value={hhmm(firstIn)} icon="log-in" tone="emerald" sub={rows[0]?(rows[0].is_late?`${rows[0].late_mins}m late`:"On time"):"Not yet"}/>
        <Tile label="Check out" value={hhmm(lastOut)} icon="log-out" tone={open?"amber":"violet"} sub={open?"Shift running":lastOut?`Worked ${Math.floor(workedTotal/60)}h ${workedTotal%60}m`:"—"}/>
      </div>

      {open&&<WorkingClock cinTime={open.check_in_time}/>}

      {open&&(breakSince
        ? <div style={{display:"flex",alignItems:"center",gap:12,background:"#fffbeb",border:"1px solid #92400e",borderRadius:16,padding:"12px 14px",marginBottom:14}}>
            <span style={{color:"#b45309",fontSize:22,display:"flex"}}><Ic n="hourglass"/></span>
            <div style={{flex:1}}><p style={{color:"#92400e",fontWeight:700,fontSize:14}}>On break since {breakSince}</p><p style={{color:"#475569",fontSize:13}}>{breakMinsNow} min · not counted as working time</p></div>
            <button onClick={()=>onBreak("end")} style={{...S.outline,background:"#b45309",color:"#fff",border:"none"}}>End break</button>
          </div>
        : <button onClick={()=>onBreak("start")} style={{...S.outline,width:"100%",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><Ic n="hourglass" size={17}/>Start break{open.break_mins>0?` · ${open.break_mins} min taken`:""}</button>)}

      {(isMobile()||isField)
        ? <button onClick={act} disabled={disabled}
            style={{width:"100%",background:btn.g,border:"none",borderRadius:16,padding:"20px",cursor:disabled?"not-allowed":"pointer",color:btn.dark?"#475569":"#fff",display:"flex",flexDirection:"column",alignItems:"center",gap:6,marginBottom:16,boxShadow:disabled?"none":"0 8px 22px rgba(67,56,202,.28)"}}>
            <span style={{fontSize:28,display:"flex"}}><Ic n={btn.ic}/></span>
            <span style={{fontSize:17,fontWeight:700}}>{btn.t}</span>
            <span style={{fontSize:13,opacity:.85,fontWeight:500}}>{btn.s}</span>
          </button>
        : (status!=="done"&&<div style={{background:"#f8fafc",border:"1.5px dashed #94a3b8",borderRadius:16,padding:20,textAlign:"center",marginBottom:16}}>
            <p style={{fontSize:26,marginBottom:6,color:"#4338ca"}}>💻</p>
            <p style={{color:"#0f172a",fontWeight:700,fontSize:15}}>Use your mobile phone</p>
            <p style={{color:"#475569",fontSize:13}}>Attendance can only be marked from a mobile device</p>
          </div>)
      }

      {rows.length>0&&(
        <div style={{background:C.card,borderRadius:16,padding:16,marginBottom:16}}>
          <p style={{color:"#475569",fontSize:12.5,fontWeight:700,letterSpacing:.4,textTransform:"uppercase",marginBottom:10}}>Today's log</p>
          {rows.map((r,i)=>{
            const w = r.worked_mins!=null ? Number(r.worked_mins) : (r.check_out_time ? Math.max(0,toM(r.check_out_time)-toM(r.check_in_time)) : null);
            return(
              <div key={r.id||i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderTop:i?"1px solid #e2e8f0":"none"}}>
                <div style={{width:32,height:32,borderRadius:10,background:"#eef2ff",color:"#4338ca",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13}}>S{r.slot||i+1}</div>
                <div style={{flex:1}}>
                  <p style={{color:"#0f172a",fontSize:15,fontWeight:600}}>{hhmm(r.check_in_time)} <span style={{color:"#64748b"}}>→</span> {r.check_out_time?hhmm(r.check_out_time):<span style={{color:"#b45309"}}>running</span>}</p>
                  <div style={{display:"flex",gap:6,marginTop:3,flexWrap:"wrap"}}>
                    {r.is_late&&<span style={{background:"#fffbeb",color:"#92400e",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:600}}>{r.late_mins}m late</span>}
                    {r.is_early_checkout&&<span style={{background:"#fff1f2",color:"#9f1239",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:600}}>Early -{r.early_mins}m</span>}
                    {r.break_mins>0&&<span style={{background:"#f1f5f9",color:"#334155",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:600}}>Break {r.break_mins}m</span>}
                    {r.is_auto_checkout&&<span style={{background:"#f5f3ff",color:"#5b21b6",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:600}}>Auto check-out</span>}
                    {r.missed_checkout&&<span style={{background:"#fff1f2",color:"#9f1239",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:600}}>Missed check-out</span>}
                  </div>
                </div>
                <span style={{color:"#334155",fontSize:14,fontWeight:700}}>{w!=null?`${Math.floor(w/60)}h ${pad(w%60)}m`:"—"}</span>
              </div>
            );
          })}
        </div>
      )}

      {stats&&(
        <div style={{background:C.card,borderRadius:16,padding:18}}>
          <p style={{color:"#475569",fontSize:12.5,fontWeight:700,letterSpacing:.4,textTransform:"uppercase"}}>This month · you will receive{stats.inProgress?" (so far)":""}</p>
          <p style={{color:"#4338ca",fontSize:32,fontWeight:700,margin:"4px 0 12px",letterSpacing:"-.5px"}}>{fmt(stats.netEarned||0)}</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12}}>
            {[["Present",stats.presentDays,"#15803d"],["Absent",stats.absentDays,"#be123c"],["Late",stats.lateDays,"#b45309"],["Paid days",`${Number(stats.paidDays||0).toFixed(1).replace(/\.0$/,"")}/30`,"#0369a1"]].map(([l,v,c])=>(
              <div key={l} style={{background:`${c}12`,border:`1px solid ${c}30`,borderRadius:12,padding:"9px 4px",textAlign:"center"}}>
                <p style={{color:c,fontSize:17,fontWeight:700}}>{v??0}</p><p style={{color:"#475569",fontSize:12,fontWeight:600}}>{l}</p>
              </div>))}
          </div>
          {cuts.map(a=>(<div key={a.id} style={{display:"flex",justifyContent:"space-between",gap:10,fontSize:13.5,padding:"5px 0",color:"#9f1239"}}><span style={{color:"#334155"}}>{a.reason}</span><b>-{fmt(a.amount)}</b></div>))}
          {adds.map(a=>(<div key={a.id} style={{display:"flex",justifyContent:"space-between",gap:10,fontSize:13.5,padding:"5px 0",color:"#4338ca"}}><span style={{color:"#334155"}}>{a.reason}</span><b>+{fmt(a.amount)}</b></div>))}
          <p style={{color:"#64748b",fontSize:12.5,marginTop:8}}>Full breakdown in Pay → Salary.</p>
        </div>
      )}
    </div>
  );
}


function EmpShifts({user, notify}) {
  const [schedules, setSchedules] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState("upcoming");
  const [loading, setLoading] = useState(true);
  const [defaultShift, setDefaultShift] = useState(null);
  const [reqDate,setReqDate]=useState(""), [reqShift,setReqShift]=useState(""), [reqNote,setReqNote]=useState("");

  const load = async () => {
    try {
      const now = new Date();
      const from = new Date(); from.setDate(from.getDate()-2);
      const to = new Date(); to.setDate(to.getDate()+14);
      const [sc,sh,rq,shiftInfo] = await Promise.all([
        GET("/api/schedules",{from:from.toISOString().split("T")[0],to:to.toISOString().split("T")[0],employee_id:user.id}),
        GET("/api/shifts"),
        GET("/api/shift-requests"),
        GET("/api/my-shift-info"),
      ]);
      setSchedules(sc||[]); setShifts(sh||[]); setRequests(rq||[]);
      // Store org/employee default shift for fallback display
      if(shiftInfo?.emp_shift_id||shiftInfo?.org_shift_id) {
        const defaultSh = shiftInfo.emp_shift_id
          ? {id:shiftInfo.emp_shift_id,name:shiftInfo.emp_shift_name,start_time:shiftInfo.emp_start,end_time:shiftInfo.emp_end,color:"#1d4ed8",source:"employee"}
          : {id:shiftInfo.org_shift_id,name:shiftInfo.org_shift_name,start_time:shiftInfo.org_start,end_time:shiftInfo.org_end,color:"#15803d",source:"org"};
        setDefaultShift(defaultSh);
      }
    } catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);

  const submitReq = async () => {
    if(!reqDate||!reqShift){notify("Select date and shift","error");return;}
    try {
      await POST("/api/shift-requests",{requested_shift_id:reqShift,date:reqDate,note:reqNote,manager_id:user.manager_id});
      notify("Request sent ✓"); setReqDate(""); setReqShift(""); setReqNote(""); load();
    } catch(e){notify(e.message,"error");}
  };

  const days=[]; for(let i=-2;i<=13;i++){const d=new Date();d.setDate(d.getDate()+i);days.push(d.toISOString().split("T")[0]);}
  const pending=requests.filter(r=>r.status==="pending");

  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>My Shifts</h2>
      <TabBar tabs={[["upcoming","📅 Schedule"],["request","🔄 Request"]]} active={tab} onChange={setTab}/>
      {tab==="upcoming"&&(
        <div>
          {pending.length>0&&<div style={{background:"rgba(245,158,11,.10)",borderRadius:14,padding:14,marginBottom:14,border:`1px solid #b45309`}}><p style={{color:"#b45309",fontWeight:700,fontSize:13}}>⏳ {pending.length} pending request(s)</p></div>}
          {days.map(ds=>{
            const sc=schedules.find(s=>s.date===ds&&s.is_override)||schedules.find(s=>s.date===ds&&!s.is_override);
            // Fallback to employee default shift if no schedule assigned
            const defShift=!sc?defaultShift:null;
            const shiftInfo=sc||defShift;
            const isToday=ds===today();
            return(
              <div key={ds} style={{background:isToday?`linear-gradient(135deg,${C.h8},${C.h7})`:C.white,borderRadius:16,padding:"14px 16px",marginBottom:10,boxShadow:`0 2px 8px ${C.g300}${isToday?"66":"22"}`,borderLeft:`4px solid ${shiftInfo?shiftInfo.color||C.g500:C.gr300}`}}>
                <div style={{display:"flex",justifyContent:"space-between"}}>
                  <div>
                    <p style={{color:isToday?C.white:C.gr900,fontWeight:700,fontSize:15}}>{fmtD(ds)} {isToday&&"· TODAY"}</p>
                    <p style={{color:isToday?"rgba(255,255,255,0.7)":C.gr500,fontSize:13}}>
                      {shiftInfo
                        ?`${shiftInfo.shift_name||shiftInfo.name||"Shift"} · ${String(shiftInfo.start_time||"").slice(0,5)}–${String(shiftInfo.end_time||"").slice(0,5)}`
                        :"No shift assigned — contact admin"}
                    </p>
                    {sc?.is_override&&<span style={{background:"rgba(245,158,11,.14)",color:"#b45309",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>OVERRIDE</span>}
                    {defShift&&!sc&&<span style={{background:C.g100,color:C.g600,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>Default shift</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {tab==="request"&&(
        <div style={{background:C.card,borderRadius:20,padding:20,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
          <p style={{color:C.g800,fontWeight:700,fontSize:15,marginBottom:14}}>Request shift change</p>
          <label style={S.label}>Date</label>
          <input style={S.input} type="date" value={reqDate} min={today()} onChange={e=>setReqDate(e.target.value)}/>
          <label style={S.label}>Requested shift</label>
          <select style={S.select} value={reqShift} onChange={e=>setReqShift(e.target.value)}>
            <option value="">Select shift</option>
            {shifts.map(s=><option key={s.id} value={s.id}>{s.name} · {s.start_time?.slice(0,5)}–{s.end_time?.slice(0,5)}</option>)}
          </select>
          <label style={S.label}>Reason</label>
          <input style={S.input} placeholder="Optional note" value={reqNote} onChange={e=>setReqNote(e.target.value)}/>
          <button style={S.btn} onClick={submitReq}>Send request</button>
        </div>
      )}
    </div>
  );
}

function EmpHistory({user, notify}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const {from,to} = monthRange();
  useEffect(()=>{
    GET("/api/attendance",{from,to,employee_id:user.id})
      .then(r=>setRecords(r||[]))
      .catch(e=>notify(e.message,"error"))
      .finally(()=>setLoading(false));
  },[]);
  const grouped = records.reduce((a,r)=>{ const dk=r.date?String(r.date).split("T")[0]:null; if(!dk)return a; (a[dk]=a[dk]||[]).push({...r,date:dk}); return a; },{});
  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>Attendance History</h2>
      {Object.entries(grouped).sort((a,b)=>b[0].localeCompare(a[0])).map(([ds,recs])=>{
        const rec=recs[0]; const cin=rec?.check_in_time?{...rec,check_in_time:String(rec.check_in_time).slice(0,5)}:null; const cout=rec?.check_out_time?String(rec.check_out_time).slice(0,5):null;
        const worked=rec?.worked_mins;
        return(
          <div key={ds} style={{background:C.card,borderRadius:18,padding:16,marginBottom:10,boxShadow:`0 2px 8px rgba(15,23,42,.10)`,borderLeft:`4px solid ${cin?.is_late?C.amber:"#16a34a"}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontWeight:700,color:C.gr900}}>{fmtD(ds)}</span>
              <div style={{display:"flex",gap:6}}>
                {cin?.shift_name&&<span style={{background:C.g100,color:C.g700,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>{cin.shift_name}</span>}
                {cin?.is_late&&<span style={{background:"rgba(245,158,11,.10)",color:C.amber,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>{cin.late_mins}m LATE</span>}
                {cin?.admin_edited&&<span style={{background:"rgba(139,92,246,.16)",color:C.violet,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>EDITED</span>}
                {cin?.is_auto_checkout&&<span style={{background:"rgba(245,158,11,.14)",color:"#b45309",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>🤖 AUTO</span>}
                {cin?.is_early_checkout&&!cin?.early_penalty_waived&&<span style={{background:"rgba(239,68,68,.14)",color:C.red,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>⚡ EARLY -{cin.early_mins}m</span>}
                {cin?.is_early_checkout&&cin?.early_penalty_waived&&<span style={{background:"rgba(34,197,94,.14)",color:"#15803d",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>✅ WAIVED</span>}
              </div>
            </div>
            {recs.filter(r=>r.check_in_time).sort((x,y)=>(x.slot||1)-(y.slot||1)).map((r,i)=>{
              const w=r.worked_mins!=null?Number(r.worked_mins):(r.check_out_time?Math.max(0,toM(r.check_out_time)-toM(r.check_in_time)):null);
              return(
                <div key={r.id||i} style={{display:"flex",gap:14,flexWrap:"wrap",alignItems:"center",padding:i?"6px 0 0":0}}>
                  {recs.length>1&&<span style={{color:"#64748b",fontWeight:700,fontSize:12}}>S{r.slot||i+1}</span>}
                  <span style={{color:C.g600,fontSize:14,fontWeight:600}}>▶ {String(r.check_in_time).slice(0,5)}</span>
                  <span style={{color:r.check_out_time?C.gr500:"#b45309",fontSize:14}}>⏹ {r.check_out_time?String(r.check_out_time).slice(0,5):"no check-out"}</span>
                  {w!=null&&<span style={{color:C.gr500,fontSize:13}}>⏱ {Math.floor(w/60)}h {w%60}m</span>}
                </div>);
            })}
            {cin?.branch_name&&<p style={{color:C.gr500,fontSize:12,marginTop:5}}>📍 {cin.branch_name}</p>}
          </div>
        );
      })}
      {Object.keys(grouped).length===0&&<Empty icon="📋" msg="No attendance this month"/>}
    </div>
  );
}

function EmpSalary({user, notify}) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [ym, setYm] = useState({y:now.getFullYear(), m:now.getMonth()+1});
  const load = () => {
    setLoading(true);
    GET("/api/my-salary",{year:ym.y,month:ym.m})
      .then(r=>setReport(r))
      .catch(e=>notify(e.message,"error"))
      .finally(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[ym.y,ym.m]);
  const shift = d => setYm(({y,m})=>{ let nm=m+d, ny=y; if(nm<1){nm=12;ny--;} if(nm>12){nm=1;ny++;} return {y:ny,m:nm}; });
  const r = report;
  const adds = (r?.adjustments||[]).filter(a=>["bonus","overtime"].includes(a.type));
  const cuts = (r?.adjustments||[]).filter(a=>!["bonus","overtime"].includes(a.type));
  const TL = {overtime:"Overtime",bonus:"Bonus",penalty:"Penalty",performance:"Performance",mistake:"Mistake",deduction:"Deduction",correction:"Correction"};
  const Line = ({l,v,c,sub}) => (
    <div style={{display:"flex",justifyContent:"space-between",gap:12,padding:"11px 0",borderBottom:"1px solid #e2e8f0"}}>
      <div style={{minWidth:0}}><p style={{color:"#334155",fontSize:14.5}}>{l}</p>{sub&&<p style={{color:"#64748b",fontSize:12.5,marginTop:1}}>{sub}</p>}</div>
      <span style={{color:c||"#0f172a",fontWeight:700,fontSize:14.5,whiteSpace:"nowrap"}}>{v}</span>
    </div>);
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
        <h2 style={{color:"#0f172a",fontSize:22,fontWeight:700}}>My salary</h2>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <button aria-label="Previous month" onClick={()=>shift(-1)} style={S.iconBtn}><Ic n="chevron-left"/></button>
          <span style={{color:"#0f172a",fontWeight:600,fontSize:14,minWidth:96,textAlign:"center"}}>{MONTHS[ym.m-1].slice(0,3)} {ym.y}</span>
          <button aria-label="Next month" onClick={()=>shift(1)} style={S.iconBtn}><Ic n="chevron-right"/></button>
        </div>
      </div>
      {loading?<Spinner/>:!r?<Empty icon="💰" msg="No salary data yet"/>:(<>
        <div style={{background:"linear-gradient(135deg,#1e2982,#4338ca 62%,#4f46e5)",borderRadius:20,padding:24,marginBottom:18,boxShadow:"0 10px 30px rgba(0,0,0,.18)"}}>
          <p style={{color:"rgba(255,255,255,.8)",fontSize:13.5}}>Net pay you will receive{r.inProgress?" (so far)":""}</p>
          <p style={{color:"#fff",fontSize:38,fontWeight:700,margin:"6px 0 2px",letterSpacing:"-.8px"}}>{fmt(r.netEarned||0)}</p>
          <p style={{color:"rgba(255,255,255,.7)",fontSize:13.5}}>Monthly salary {fmt(r.salary||user.salary||0)} · {Number(r.paidDays||0).toFixed(1).replace(/\.0$/,"")} of 30 paid days</p>
        </div>
        <div style={{background:C.card,borderRadius:16,padding:"6px 18px",marginBottom:14}}>
          <p style={{color:"#4338ca",fontWeight:700,fontSize:12.5,letterSpacing:.4,textTransform:"uppercase",padding:"12px 0 2px"}}>Earnings</p>
          <Line l="Gross earned" sub={`${r.presentDays} present · ${r.absentDays} absent · ${r.halfDays||0} half-day`} v={fmt(r.earnedGross||0)}/>
          {adds.map(a=><Line key={a.id} l={`${TL[a.type]||a.type}: ${a.reason}`} sub={a.created_by_name?`by ${a.created_by_name}`:null} v={`+${fmt(a.amount)}`} c="#4338ca"/>)}
        </div>
        <div style={{background:C.card,borderRadius:16,padding:"6px 18px",marginBottom:14}}>
          <p style={{color:"#be123c",fontWeight:700,fontSize:12.5,letterSpacing:.4,textTransform:"uppercase",padding:"12px 0 2px"}}>Deductions</p>
          <Line l="Late arrivals" sub={`${r.lateDays||0} late`} v={`-${fmt(r.lateDeductions||0)}`} c="#be123c"/>
          {(r.leaveDeductions>0)&&<Line l="Leave deductions" v={`-${fmt(r.leaveDeductions)}`} c="#be123c"/>}
          {(r.noShowDeductions>0)&&<Line l="No-shows" v={`-${fmt(r.noShowDeductions)}`} c="#be123c"/>}
          <Line l="Early check-outs" v={`-${fmt(r.earlyDeductions||0)}`} c="#be123c"/>
          <Line l="Salary advance recovery" v={`-${fmt(r.advanceDeduction||0)}`} c="#be123c"/>
          {cuts.map(a=><Line key={a.id} l={`${TL[a.type]||a.type}: ${a.reason}`} sub={a.created_by_name?`by ${a.created_by_name}`:null} v={`-${fmt(a.amount)}`} c="#be123c"/>)}
          <Line l="Total deductions" v={`-${fmt(r.totalDeductions||0)}`} c="#9f1239"/>
        </div>
        <div style={{background:"#eef2ff",border:"1px solid #a7f3d1",borderRadius:16,padding:"16px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{color:"#312e81",fontWeight:700,fontSize:16}}>Net pay</span>
          <span style={{color:"#4338ca",fontWeight:700,fontSize:24}}>{fmt(r.netEarned||0)}</span>
        </div>
      </>)}
    </div>
  );
}


function EmpProfile({user, notify}) {
  const [history, setHistory] = useState([]);
  useEffect(()=>{
    GET("/api/status-history",{employee_id:user.id}).then(r=>setHistory(r||[])).catch(()=>{});
  },[user.id]);
  const sc=STATUS_CFG[user.status||"active"]||STATUS_CFG.active;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>My Profile</h2>
      <div style={{background:`linear-gradient(135deg,${C.h8},${C.h6})`,borderRadius:24,padding:24,marginBottom:16}}>
        <div style={{width:60,height:60,background:"rgba(255,255,255,0.2)",borderRadius:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,marginBottom:14}}>👤</div>
        <h3 style={{color:C.white,fontSize:20,fontWeight:700}}>{user.name}</h3>
        <p style={{color:"rgba(255,255,255,0.7)",fontSize:14}}>{user.designation}</p>
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <span style={{background:sc.bg,color:sc.color,fontSize:12,padding:"4px 12px",borderRadius:20,fontWeight:700}}>{sc.label}</span>
          <span style={{background:"#e2e8f0",color:C.white,fontSize:12,padding:"4px 12px",borderRadius:20,fontWeight:700}}>{ROLE_CFG[user.role]?.label}</span>
        </div>
      </div>
      <div style={{background:C.card,borderRadius:20,padding:20,marginBottom:16,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
        {[["📱 Phone",user.phone],["🏢 Branch",user.branch_name],["🏛 Organization",user.org_name],["📅 Joined",user.date_of_joining?fmtDF(user.date_of_joining):"—"]].map(([l,v])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:`1px solid ${C.g50}`}}>
            <span style={{color:C.gr500,fontSize:14}}>{l}</span>
            <span style={{color:C.gr900,fontWeight:600,fontSize:14}}>{v||"—"}</span>
          </div>
        ))}
      </div>
      <EmpProfileDetails user={user} notify={notify}/>
      <div style={{background:C.card,borderRadius:20,padding:20,marginTop:16,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
        <p style={{color:C.g800,fontWeight:700,fontSize:15,marginBottom:14}}>🔑 Change Password</p>
        <ChangePasswordBox notify={notify}/>
      </div>
    </div>
  );
}

// ── HR: signature pad, documents, contracts, editable profile ───────────
function SignaturePad({onChange, height=140}) {
  const ref = useRef(null); const drawing = useRef(false); const last = useRef(null);
  const [has, setHas] = useState(false);
  const pos = e => { const r = ref.current.getBoundingClientRect(); return [(e.clientX-r.left)*(ref.current.width/r.width), (e.clientY-r.top)*(ref.current.height/r.height)]; };
  const down = e => { e.preventDefault(); drawing.current = true; last.current = pos(e); ref.current.setPointerCapture&&ref.current.setPointerCapture(e.pointerId); };
  const move = e => {
    if(!drawing.current) return; e.preventDefault();
    const c = ref.current.getContext("2d"); const p = pos(e);
    c.strokeStyle = "#1e2982"; c.lineWidth = 3; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(last.current[0], last.current[1]); c.lineTo(p[0], p[1]); c.stroke(); last.current = p;
  };
  const up = () => { if(!drawing.current) return; drawing.current = false; setHas(true); onChange(ref.current.toDataURL("image/png")); };
  const clear = () => { const c = ref.current; c.getContext("2d").clearRect(0,0,c.width,c.height); setHas(false); onChange(null); };
  return (
    <div>
      <canvas ref={ref} width={600} height={height*600/320} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
        style={{width:"100%",height,background:"#f8fafc",border:"1.5px dashed #94a3b8",borderRadius:12,touchAction:"none",display:"block"}}/>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:12.5,color:"#475569"}}>
        <span>{has?"Signature captured":"Sign here with finger or mouse"}</span>
        <button type="button" onClick={clear} style={{background:"none",border:"none",color:"#4338ca",fontWeight:700,cursor:"pointer",fontSize:13}}>Clear</button>
      </div>
    </div>
  );
}

const openDoc = async (id, notify) => {
  const w = window.open("", "_blank");
  try {
    const f = await GET("/api/documents/"+id+"/file");
    const bin = atob(f.data.split(",")[1]); const arr = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([arr],{type:f.mime||f.data.slice(5,f.data.indexOf(";"))}));
    if(w) w.location.href = url; else window.location.href = url;
  } catch(e) { if(w) w.close(); notify&&notify(e.message||"Could not open","error"); }
};
const fileToDataUrl = f => new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(new Error("Could not read file")); r.readAsDataURL(f); });

function AgreementGate({user, notify}) {
  const [docs, setDocs] = useState([]); const [seen, setSeen] = useState({}); const [ticked, setTicked] = useState({}); const [busy, setBusy] = useState(false);
  const load = () => GET("/api/documents").then(r=>setDocs(Array.isArray(r)?r:[])).catch(()=>{});
  useEffect(()=>{ if(user.role!=="super_admin") load(); },[user.id]);
  const pending = docs.filter(d=>d.required && d.active && !d.agreed);
  if(!pending.length) return null;
  const ready = pending.filter(d=>ticked[d.id]);
  const agree = async () => {
    setBusy(true);
    try { for(const d of ready) await POST("/api/documents/"+d.id+"/agree",{}); notify("Thank you — recorded ✓"); await load(); }
    catch(e) { notify(e.message,"error"); } finally { setBusy(false); }
  };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,18,64,.82)",zIndex:400,display:"flex",alignItems:"center",justifyContent:"center",padding:14}}>
      <div style={{background:"#fff",borderRadius:20,padding:20,width:"100%",maxWidth:520,maxHeight:"92vh",overflowY:"auto"}}>
        <p style={{fontWeight:800,fontSize:19,color:"#0f172a",marginBottom:4}}>Please read and agree</p>
        <p style={{fontSize:13.5,color:"#475569",marginBottom:14}}>Open each document, read it, then tick to agree. You must agree to continue.</p>
        {pending.map(d=>(
          <div key={d.id} style={{border:"1px solid #e2e8f0",borderRadius:14,padding:12,marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{flex:1}}><p style={{fontWeight:700,fontSize:14.5,color:"#0f172a"}}>{d.title}</p><p style={{fontSize:12,color:"#475569"}}>{d.category}{d.version>1?` · updated (v${d.version})`:""}</p></div>
              <button style={{...S.outline,minHeight:40,padding:"0 14px"}} onClick={()=>{ setSeen(p=>({...p,[d.id]:true})); openDoc(d.id,notify); }}>Open</button>
            </div>
            <label style={{display:"flex",gap:8,alignItems:"center",marginTop:10,fontSize:13.5,color:seen[d.id]?"#0f172a":"#94a3b8",cursor:seen[d.id]?"pointer":"not-allowed"}}>
              <input type="checkbox" disabled={!seen[d.id]} checked={!!ticked[d.id]} onChange={e=>setTicked(p=>({...p,[d.id]:e.target.checked}))}/> I have read and I agree
            </label>
          </div>
        ))}
        <button style={{...S.btn,opacity:ready.length===pending.length?1:.5}} disabled={busy||ready.length!==pending.length} onClick={agree}>{busy?"Saving…":"Agree & continue"}</button>
      </div>
    </div>
  );
}

function EmpDocuments({user, notify}) {
  const [docs, setDocs] = useState(null);
  const load = () => GET("/api/documents").then(r=>setDocs(Array.isArray(r)?r:[])).catch(e=>{notify(e.message,"error");setDocs([]);});
  useEffect(()=>{ load(); },[]);
  const cats = [...new Set((docs||[]).map(d=>d.category||"Other"))];
  return (
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:4}}>Company documents</h2>
      <p style={{color:C.gr500,fontSize:13.5,marginBottom:16}}>Handbook, leave policy and other rules. You can read them any time.</p>
      {docs===null&&<p style={{color:C.gr500}}>Loading…</p>}
      {docs&&!docs.length&&<div style={{background:C.card,borderRadius:18,padding:20,color:C.gr500}}>No documents shared yet.</div>}
      {cats.map(cat=>(
        <div key={cat} style={{marginBottom:16}}>
          <p style={{fontSize:12,fontWeight:800,letterSpacing:.6,color:"#4338ca",textTransform:"uppercase",marginBottom:8}}>{cat}</p>
          {docs.filter(d=>(d.category||"Other")===cat).map(d=>(
            <div key={d.id} style={{background:C.card,borderRadius:16,padding:14,marginBottom:8,display:"flex",alignItems:"center",gap:12,boxShadow:"0 2px 10px rgba(15,23,42,.08)"}}>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontWeight:700,fontSize:14.5,color:"#0f172a"}}>{d.title}</p>
                <p style={{fontSize:12.5,color:d.agreed?"#15803d":d.required?"#b45309":"#475569",fontWeight:600}}>{d.agreed?`Agreed ${fmtDF(d.agreed_at)}`:d.required?"Agreement pending":"For reference"}</p>
              </div>
              <button style={{...S.outline,minHeight:40,padding:"0 14px"}} onClick={()=>openDoc(d.id,notify)}>Read</button>
              {!d.agreed&&d.required&&<button style={{...S.btn,width:"auto",marginTop:0,minHeight:40,padding:"0 14px",fontSize:13.5}} onClick={async()=>{ try{ await openDoc(d.id,notify); if(window.confirm("I have read this document and I agree to it.")){ await POST("/api/documents/"+d.id+"/agree",{}); notify("Recorded ✓"); load(); } }catch(e){notify(e.message,"error");} }}>Agree</button>}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const printContract = c => {
  const w = window.open("","_blank"); if(!w) return;
  const esc = t => String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
  w.document.write(`<html><head><title>${esc(c.title)}</title><style>body{font-family:Poppins,Arial,sans-serif;max-width:780px;margin:30px auto;padding:0 20px;color:#0f172a;line-height:1.55}h1{font-size:22px;text-align:center}pre{white-space:pre-wrap;font-family:inherit;font-size:14px}.sig{display:flex;gap:40px;margin-top:40px}.sig div{flex:1}.sig img{height:70px;display:block}.line{border-top:1px solid #0f172a;margin-top:4px;padding-top:4px;font-size:13px}</style></head><body><h1>${esc(c.title)}</h1><pre>${esc(c.body)}</pre><div class="sig"><div>${c.admin_signature?`<img src="${c.admin_signature}"/>`:"<div style='height:70px'></div>"}<div class="line">For the Company: ${esc(c.admin_name)}<br/>${c.admin_signed_at?new Date(c.admin_signed_at).toLocaleString("en-IN"):""}</div></div><div>${c.employee_signature?`<img src="${c.employee_signature}"/>`:"<div style='height:70px'></div>"}<div class="line">Employee: ${esc(c.employee_sign_name||c.employee_name)}<br/>${c.employee_signed_at?new Date(c.employee_signed_at).toLocaleString("en-IN"):"Not yet signed"}</div></div></div><script>setTimeout(()=>window.print(),400)<\/script></body></html>`);
  w.document.close();
};
const CONTRACT_STATUS = {pending_employee:["Awaiting employee","#b45309","#fef3c7"],signed:["Signed by both","#15803d","#dcfce7"],cancelled:["Cancelled","#be123c","#ffe4e6"]};

function ContractView({c, onClose, onSigned, notify, canSign}) {
  const [sig, setSig] = useState(null); const [agree, setAgree] = useState(false); const [busy, setBusy] = useState(false);
  const st = CONTRACT_STATUS[c.status]||CONTRACT_STATUS.pending_employee;
  const sign = async () => {
    setBusy(true);
    try { await POST("/api/contracts/"+c.id+"/sign",{signature:sig,name:c.employee_name}); notify("Contract signed ✓"); onSigned&&onSigned(); }
    catch(e) { notify(e.message,"error"); setBusy(false); }
  };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,18,64,.7)",zIndex:350,display:"flex",alignItems:"center",justifyContent:"center",padding:12}}>
      <div style={{background:"#fff",borderRadius:20,padding:18,width:"100%",maxWidth:680,maxHeight:"94vh",overflowY:"auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
          <p style={{flex:1,fontWeight:800,fontSize:17,color:"#0f172a"}}>{c.title}</p>
          <span style={{background:st[2],color:st[1],fontSize:12,fontWeight:700,padding:"4px 10px",borderRadius:20}}>{st[0]}</span>
        </div>
        <pre style={{whiteSpace:"pre-wrap",fontFamily:"inherit",fontSize:13.5,lineHeight:1.6,color:"#0f172a",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:12,padding:14,maxHeight:"44vh",overflowY:"auto"}}>{c.body}</pre>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:12}}>
          <div><p style={{fontSize:12,color:"#475569",fontWeight:700}}>Company</p>{c.admin_signature&&<img src={c.admin_signature} alt="" style={{height:56,display:"block"}}/>}<p style={{fontSize:12.5,color:"#0f172a"}}>{c.admin_name}</p></div>
          <div><p style={{fontSize:12,color:"#475569",fontWeight:700}}>Employee</p>{c.employee_signature?<img src={c.employee_signature} alt="" style={{height:56,display:"block"}}/>:<p style={{fontSize:12.5,color:"#94a3b8",height:56}}>Not signed yet</p>}<p style={{fontSize:12.5,color:"#0f172a"}}>{c.employee_signed_at?fmtDF(c.employee_signed_at):c.employee_name}</p></div>
        </div>
        {canSign&&c.status==="pending_employee"&&(
          <div style={{marginTop:14,borderTop:"1px solid #e2e8f0",paddingTop:14}}>
            <label style={{display:"flex",gap:8,alignItems:"flex-start",fontSize:13.5,color:"#0f172a",marginBottom:10}}><input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)} style={{marginTop:3}}/> I have read this contract and agree to its terms.</label>
            <SignaturePad onChange={setSig}/>
            <button style={{...S.btn,opacity:agree&&sig?1:.5}} disabled={!agree||!sig||busy} onClick={sign}>{busy?"Signing…":"Sign contract"}</button>
          </div>
        )}
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <button style={{...S.outline,flex:1,minHeight:44}} onClick={()=>printContract(c)}>Print / Save PDF</button>
          <button style={{...S.outline,flex:1,minHeight:44}} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function EmpContracts({user, notify}) {
  const [list, setList] = useState(null); const [open, setOpen] = useState(null);
  const load = () => GET("/api/contracts").then(r=>setList(Array.isArray(r)?r:[])).catch(e=>{notify(e.message,"error");setList([]);});
  useEffect(()=>{ load(); },[]);
  const show = async id => { try { setOpen(await GET("/api/contracts/"+id)); } catch(e) { notify(e.message,"error"); } };
  return (
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:4}}>My contracts</h2>
      <p style={{color:C.gr500,fontSize:13.5,marginBottom:16}}>Read, sign and keep your employment contracts here.</p>
      {list===null&&<p style={{color:C.gr500}}>Loading…</p>}
      {list&&!list.length&&<div style={{background:C.card,borderRadius:18,padding:20,color:C.gr500}}>No contracts yet.</div>}
      {(list||[]).map(c=>{ const st=CONTRACT_STATUS[c.status]||CONTRACT_STATUS.pending_employee; return(
        <div key={c.id} onClick={()=>show(c.id)} style={{background:C.card,borderRadius:16,padding:14,marginBottom:8,display:"flex",alignItems:"center",gap:12,cursor:"pointer",boxShadow:"0 2px 10px rgba(15,23,42,.08)"}}>
          <div style={{flex:1}}><p style={{fontWeight:700,fontSize:14.5,color:"#0f172a"}}>{c.title}</p><p style={{fontSize:12.5,color:"#475569"}}>{fmtDF(c.created_at)}</p></div>
          <span style={{background:st[2],color:st[1],fontSize:12,fontWeight:700,padding:"4px 10px",borderRadius:20}}>{c.status==="pending_employee"?"Sign now":st[0]}</span>
        </div>); })}
      {open&&<ContractView c={open} canSign notify={notify} onClose={()=>setOpen(null)} onSigned={()=>{setOpen(null);load();}}/>}
    </div>
  );
}

function EmpProfileDetails({user, notify}) {
  const [f, setF] = useState(null); const [saving, setSaving] = useState(false);
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  useEffect(()=>{ GET("/api/me/profile").then(r=>setF({...r,dob:r.dob?String(r.dob).split("T")[0]:""})).catch(e=>{notify("Could not load saved details: "+e.message+" (server may need redeploy)","error");setF({});}); },[]);
  if(!f) return <div style={{background:C.card,borderRadius:20,padding:20,marginBottom:16,color:C.gr500}}>Loading details…</div>;
  const save = async () => {
    setSaving(true);
    try {
      const b = {}; ["aadhaar_no","pan_no","dob","father_name","personal_email","blood_group","address","emergency_contact_name","emergency_contact_no","bank_name","bank_account_no","bank_ifsc"].forEach(k=>b[k]=f[k]||"");
      await PATCH("/api/me/profile", b); notify("Details saved ✓");
    } catch(e) { notify(e.message,"error"); } finally { setSaving(false); }
  };
  const fld = (k,l,ph,extra) => (
    <div style={{marginBottom:12}}><label style={S.label}>{l}</label>
      <input style={S.input} value={f[k]||""} placeholder={ph||""} onChange={e=>set(k,e.target.value)} {...(extra||{})}/></div>
  );
  return (
    <div style={{background:C.card,borderRadius:20,padding:20,marginBottom:16,boxShadow:"0 2px 10px rgba(15,23,42,.10)"}}>
      <p style={{color:C.g800,fontWeight:700,fontSize:15,marginBottom:4}}>My details</p>
      <p style={{color:C.gr500,fontSize:12.5,marginBottom:14}}>Keep these up to date. Only you and HR can see them.</p>
      <div style={{marginBottom:14}}><PhotoPicker empId={user.id} photo={f.photo} g={f.gender} size={60} notify={notify} onDone={d=>set("photo",d)}/></div>
      {fld("aadhaar_no","Aadhaar number","12 digits",{inputMode:"numeric",maxLength:14})}
      {fld("pan_no","PAN number","ABCDE1234F",{maxLength:10,style:{...S.input,textTransform:"uppercase"}})}
      <div style={{marginBottom:12}}><label style={S.label}>Date of birth</label><input type="date" style={S.input} value={f.dob||""} onChange={e=>set("dob",e.target.value)}/></div>
      {fld("father_name","Father / spouse name")}
      {fld("personal_email","Email","name@example.com",{type:"email"})}
      <div style={{marginBottom:12}}><label style={S.label}>Blood group</label>
        <select style={S.select} value={f.blood_group||""} onChange={e=>set("blood_group",e.target.value)}><option value="">Select</option>{["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(b=><option key={b}>{b}</option>)}</select></div>
      <div style={{marginBottom:12}}><label style={S.label}>Address</label><textarea style={{...S.input,minHeight:80,fontFamily:"inherit"}} value={f.address||""} onChange={e=>set("address",e.target.value)}/></div>
      {fld("emergency_contact_name","Emergency contact name")}
      {fld("emergency_contact_no","Emergency contact number","10 digits",{inputMode:"numeric",maxLength:10})}
      <p style={{color:C.g800,fontWeight:700,fontSize:14,margin:"16px 0 10px"}}>Bank details for salary</p>
      {fld("bank_name","Bank name")}
      {fld("bank_account_no","Account number",null,{inputMode:"numeric"})}
      {fld("bank_ifsc","IFSC code","SBIN0001234",{maxLength:11,style:{...S.input,textTransform:"uppercase"}})}
      <button style={S.btn} disabled={saving} onClick={save}>{saving?"Saving…":"Save details"}</button>
    </div>
  );
}

const DOC_CATS = ["Handbook","Leave policy","Code of conduct","Safety / hygiene","Other"];
function AdminDocuments({user, notify, activeOrgId}) {
  const [docs, setDocs] = useState([]); const [f, setF] = useState({title:"",category:"Handbook",required:true,file:null}); const [busy, setBusy] = useState(false); const [acks, setAcks] = useState(null);
  const load = () => GET("/api/documents",{org_id:activeOrgId}).then(r=>setDocs(Array.isArray(r)?r:[])).catch(e=>notify(e.message,"error"));
  useEffect(()=>{ load(); },[activeOrgId]);
  const upload = async () => {
    if(!f.title||!f.file) return notify("Add a title and choose a PDF or image","error");
    setBusy(true);
    try { const data = await fileToDataUrl(f.file);
      await POST("/api/documents?org_id="+(activeOrgId||""),{title:f.title,category:f.category,required:f.required,filename:f.file.name,mime:f.file.type,data});
      setF({title:"",category:"Handbook",required:true,file:null}); notify("Uploaded ✓ — staff will be asked to agree"); load();
    } catch(e) { notify(e.message,"error"); } finally { setBusy(false); }
  };
  const replaceFile = async (d, file) => { if(!file) return; try { const data=await fileToDataUrl(file); await PATCH("/api/documents/"+d.id,{data,filename:file.name,mime:file.type}); notify("New version uploaded — everyone must agree again"); load(); } catch(e){ notify(e.message,"error"); } };
  const showAcks = async d => { try { setAcks({doc:d,rows:await GET("/api/documents/"+d.id+"/acks")}); } catch(e) { notify(e.message,"error"); } };
  return (
    <div style={{padding:"4px 0"}}>
      <div style={{background:"#fff",borderRadius:20,padding:20,marginBottom:16,boxShadow:"0 2px 10px rgba(15,23,42,.10)"}}>
        <p style={{fontWeight:700,fontSize:16,color:"#0f172a",marginBottom:4}}>Upload a document</p>
        <p style={{fontSize:13,color:"#475569",marginBottom:12}}>Handbook, leave policy, rules. PDF or image, up to about 6 MB. Staff can read it any time and must agree.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
          <div><label style={S.label}>Title</label><input style={S.input} value={f.title} onChange={e=>setF(p=>({...p,title:e.target.value}))} placeholder="Employee handbook 2027"/></div>
          <div><label style={S.label}>Type</label><select style={S.select} value={f.category} onChange={e=>setF(p=>({...p,category:e.target.value}))}>{DOC_CATS.map(c=><option key={c}>{c}</option>)}</select></div>
          <div><label style={S.label}>File</label><input type="file" accept="application/pdf,image/*" onChange={e=>setF(p=>({...p,file:e.target.files[0]||null}))} style={{...S.input,padding:10}}/></div>
        </div>
        <label style={{display:"flex",gap:8,alignItems:"center",margin:"12px 0",fontSize:14,color:"#0f172a",fontWeight:600}}><input type="checkbox" checked={f.required} onChange={e=>setF(p=>({...p,required:e.target.checked}))}/> Staff must read and agree</label>
        <button style={S.btn} disabled={busy} onClick={upload}>{busy?"Uploading…":"Upload document"}</button>
      </div>
      {docs.map(d=>(
        <div key={d.id} style={{background:"#fff",borderRadius:16,padding:14,marginBottom:8,boxShadow:"0 2px 10px rgba(15,23,42,.08)",display:"flex",flexWrap:"wrap",alignItems:"center",gap:10,opacity:d.active?1:.55}}>
          <div style={{flex:"1 1 200px",minWidth:0}}>
            <p style={{fontWeight:700,fontSize:14.5,color:"#0f172a"}}>{d.title} <span style={{fontSize:11.5,color:"#475569",fontWeight:600}}>v{d.version}</span></p>
            <p style={{fontSize:12.5,color:"#475569"}}>{d.category} · {d.required?"Agreement required":"Reference only"}{d.active?"":" · Hidden"}</p>
          </div>
          <button style={{...S.outline,minHeight:38,padding:"0 12px"}} onClick={()=>openDoc(d.id,notify)}>View</button>
          {d.required&&<button style={{...S.outline,minHeight:38,padding:"0 12px"}} onClick={()=>showAcks(d)}>Agreed: {d.agreed_count}</button>}
          <label style={{...S.outline,minHeight:38,padding:"0 12px",display:"inline-flex",alignItems:"center",cursor:"pointer"}}>New version<input type="file" accept="application/pdf,image/*" style={{display:"none"}} onChange={e=>{replaceFile(d,e.target.files[0]);e.target.value="";}}/></label>
          <button style={{...S.outline,minHeight:38,padding:"0 12px"}} onClick={async()=>{ await PATCH("/api/documents/"+d.id,{active:!d.active}); load(); }}>{d.active?"Hide":"Show"}</button>
          <button style={{...S.outline,minHeight:38,padding:"0 12px",color:"#be123c",borderColor:"#fda4af"}} onClick={async()=>{ if(window.confirm("Delete this document?")){ await fetchDel(d.id); } }}>Delete</button>
        </div>
      ))}
      {acks&&(
        <div style={{position:"fixed",inset:0,background:"rgba(15,18,64,.7)",zIndex:350,display:"flex",alignItems:"center",justifyContent:"center",padding:12}} onClick={()=>setAcks(null)}>
          <div style={{background:"#fff",borderRadius:20,padding:18,width:"100%",maxWidth:480,maxHeight:"85vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
            <p style={{fontWeight:800,fontSize:16,marginBottom:10}}>{acks.doc.title}: who agreed</p>
            {acks.rows.map(r=>(<div key={r.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f1f5f9",fontSize:14}}><span>{r.name}<span style={{color:"#475569",fontSize:12}}> · {r.branch_name||""}</span></span><span style={{fontWeight:700,color:r.agreed_at?"#15803d":"#b45309"}}>{r.agreed_at?fmtDF(r.agreed_at):"Pending"}</span></div>))}
          </div>
        </div>
      )}
    </div>
  );
  async function fetchDel(id){ try{ await api("DELETE","/api/documents/"+id); notify("Deleted"); load(); }catch(e){ notify(e.message,"error"); } }
}

const buildContract = ({company, emp, designation, salary, start, end}) => {
  const d = v => v?fmtDF(v):"____________";
  return `EMPLOYMENT AGREEMENT

This Agreement is made on ${fmtDF(today())} between ${company||"the Company"} ("the Company") and ${emp.name||"____"}${emp.father_name?`, S/o or D/o or W/o ${emp.father_name}`:""}, residing at ${emp.address||"____________"} ("the Employee").
Aadhaar: ${emp.aadhaar_no||"____________"}   PAN: ${emp.pan_no||"____________"}   Phone: ${emp.phone||"____________"}

1. POSITION
The Employee is appointed as ${designation||"____________"}${emp.branch_name?` at the ${emp.branch_name} branch`:""}, reporting to the manager assigned by the Company. The Company may reasonably change duties or location in line with business needs.

2. COMMENCEMENT AND TERM
Employment begins on ${d(start)}${end?` and continues until ${d(end)}, unless ended earlier under clause 9 or renewed in writing`:" and continues until ended under clause 9"}. The first three months are a probation period.

3. SALARY
The Employee will be paid a monthly salary of Rs. ${salary?Number(salary).toLocaleString("en-IN"):"________"}, paid by bank transfer${emp.bank_account_no?` to account ending ${String(emp.bank_account_no).slice(-4)}`:""}, less statutory deductions, and less deductions for late arrival, absence, missed check-out and other items as set out in the Company's attendance and payroll policy. Overtime and bonus are paid only as approved in writing or in the app.

4. WORKING HOURS AND ATTENDANCE
Working hours follow the shift assigned in the attendance app. The Employee must mark attendance honestly through the approved method (QR with location, or the store computer with selfie). Marking attendance for another person without approval is misconduct.

5. LEAVE
Leave is governed by the Company's leave policy as published in the app, which forms part of this Agreement.

6. CONDUCT, FOOD SAFETY AND HYGIENE
The Employee will follow the Company handbook, food safety and hygiene rules, and lawful instructions of supervisors, and will treat customers and colleagues with respect.

7. CONFIDENTIALITY
The Employee will keep confidential all recipes, supplier terms, pricing, customer data and business information, during and after employment.

8. COMPANY PROPERTY
All equipment, stock and materials remain Company property and must be returned on leaving. Loss or damage through negligence may be recovered as permitted by law.

9. TERMINATION
Either party may end this Agreement by giving 30 days written notice (7 days during probation), or pay in lieu of notice. The Company may end employment without notice for serious misconduct such as theft, fraud, violence, or repeated falsification of attendance.

10. GENERAL
This Agreement, with the Company handbook and policies, is the entire agreement. Changes must be in writing. The laws of India apply and the courts at the Company's registered location have jurisdiction.

Both parties have read and agree to this Agreement and sign it electronically in the app.`;
};

function AdminContracts({user, notify, activeOrgId}) {
  const [list, setList] = useState([]); const [emps, setEmps] = useState([]); const [open, setOpen] = useState(null); const [form, setForm] = useState(null); const [busy, setBusy] = useState(false); const [sig, setSig] = useState(null);
  const load = () => GET("/api/contracts",{org_id:activeOrgId}).then(r=>setList(Array.isArray(r)?r:[])).catch(e=>notify(e.message,"error"));
  useEffect(()=>{ load(); GET("/api/employees",{org_id:activeOrgId}).then(e=>setEmps((e||[]).filter(x=>x.is_active!==false&&(x.status||"active")==="active"&&x.role!=="super_admin"))).catch(()=>{}); },[activeOrgId]);
  const pick = async id => {
    if(!id) return setForm(null);
    try {
      const p = await GET("/api/employees/"+id+"/profile");
      const designation = p.designation||"", salary = p.salary||"", start = p.date_of_joining?String(p.date_of_joining).split("T")[0]:today();
      setForm({employee_id:id,p,title:"Employment Agreement — "+p.name,designation,salary,start,end:"",body:buildContract({company:p.org_name,emp:p,designation,salary,start,end:""})});
    } catch(e) { notify(e.message,"error"); }
  };
  const rebuild = (k,v) => setForm(f=>{ const n={...f,[k]:v}; n.body=buildContract({company:f.p.org_name,emp:f.p,designation:n.designation,salary:n.salary,start:n.start,end:n.end}); return n; });
  const create = async () => {
    setBusy(true);
    try { await POST("/api/contracts",{employee_id:form.employee_id,title:form.title,body:form.body,designation:form.designation,salary:form.salary||null,start_date:form.start||null,end_date:form.end||null,admin_signature:sig,admin_name:user.name});
      notify("Contract sent to employee ✓"); setForm(null); setSig(null); load();
    } catch(e) { notify(e.message,"error"); } finally { setBusy(false); }
  };
  const show = async id => { try { setOpen(await GET("/api/contracts/"+id)); } catch(e) { notify(e.message,"error"); } };
  return (
    <div style={{padding:"4px 0"}}>
      <div style={{background:"#fff",borderRadius:20,padding:20,marginBottom:16,boxShadow:"0 2px 10px rgba(15,23,42,.10)"}}>
        <p style={{fontWeight:700,fontSize:16,color:"#0f172a",marginBottom:10}}>New contract</p>
        <label style={S.label}>Employee</label>
        <select style={S.select} value={form?.employee_id||""} onChange={e=>pick(e.target.value)}><option value="">Choose employee</option>{emps.map(e=><option key={e.id} value={e.id}>{e.name} · {e.designation||""}</option>)}</select>
        {form&&(<>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,marginTop:12}}>
            <div><label style={S.label}>Title</label><input style={S.input} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
            <div><label style={S.label}>Designation</label><input style={S.input} value={form.designation} onChange={e=>rebuild("designation",e.target.value)}/></div>
            <div><label style={S.label}>Monthly salary (Rs)</label><input style={S.input} inputMode="numeric" value={form.salary} onChange={e=>rebuild("salary",e.target.value)}/></div>
            <div><label style={S.label}>Start date</label><input type="date" style={S.input} value={form.start} onChange={e=>rebuild("start",e.target.value)}/></div>
            <div><label style={S.label}>End date (optional)</label><input type="date" style={S.input} value={form.end} onChange={e=>rebuild("end",e.target.value)}/></div>
          </div>
          {(!form.p.aadhaar_no||!form.p.address)&&<p style={{fontSize:12.5,color:"#b45309",marginTop:10}}>This employee has not filled Aadhaar or address yet. Ask them to update My details, or edit the text below.</p>}
          <label style={{...S.label,marginTop:12}}>Contract text (you can edit)</label>
          <textarea style={{...S.input,minHeight:320,fontFamily:"inherit",lineHeight:1.5}} value={form.body} onChange={e=>setForm(f=>({...f,body:e.target.value}))}/>
          <label style={{...S.label,marginTop:12}}>Your signature (for the Company)</label>
          <SignaturePad onChange={setSig}/>
          <button style={{...S.btn,opacity:sig?1:.5}} disabled={!sig||busy} onClick={create}>{busy?"Sending…":"Sign and send to employee"}</button>
        </>)}
      </div>
      {list.map(c=>{ const st=CONTRACT_STATUS[c.status]||CONTRACT_STATUS.pending_employee; return(
        <div key={c.id} style={{background:"#fff",borderRadius:16,padding:14,marginBottom:8,boxShadow:"0 2px 10px rgba(15,23,42,.08)",display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          <div style={{flex:"1 1 200px"}}><p style={{fontWeight:700,fontSize:14.5,color:"#0f172a"}}>{c.employee_name}</p><p style={{fontSize:12.5,color:"#475569"}}>{c.title} · {fmtDF(c.created_at)}</p></div>
          <span style={{background:st[2],color:st[1],fontSize:12,fontWeight:700,padding:"4px 10px",borderRadius:20}}>{st[0]}</span>
          <button style={{...S.outline,minHeight:38,padding:"0 12px"}} onClick={()=>show(c.id)}>View</button>
          {c.status==="pending_employee"&&<button style={{...S.outline,minHeight:38,padding:"0 12px",color:"#be123c",borderColor:"#fda4af"}} onClick={async()=>{ if(window.confirm("Cancel this contract?")){ try{ await POST("/api/contracts/"+c.id+"/cancel",{}); load(); }catch(e){notify(e.message,"error");} } }}>Cancel</button>}
        </div>); })}
      {!list.length&&<p style={{color:"#475569",fontSize:14}}>No contracts yet.</p>}
      {open&&<ContractView c={open} notify={notify} onClose={()=>setOpen(null)}/>}
    </div>
  );
}

// ── ADMIN APP ──────────────────────────────────────────────────────────────
const ADJ_TYPES = [
  ["overtime","Overtime","+","#4338ca"],["bonus","Bonus","+","#4338ca"],
  ["penalty","Penalty","−","#be123c"],["performance","Performance deduction","−","#be123c"],
  ["mistake","Mistake deduction","−","#be123c"],["deduction","Other deduction","−","#be123c"],
];

function AdminAdjustments({user, notify, activeOrgId}) {
  const isBA = user.role==="branch_admin";
  const n = new Date();
  const [emps, setEmps] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [f, setF] = useState({employee_id:"", type:"overtime", amount:"", reason:"", hours:""});
  const [month, setMonth] = useState(`${n.getFullYear()}-${pad(n.getMonth()+1)}`);
  const [saving, setSaving] = useState(false);
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  const [y, m] = month.split("-").map(Number);

  const load = async () => {
    try {
      const [e, a] = await Promise.all([
        GET("/api/employees",{org_id:activeOrgId}),
        GET("/api/salary-adjustments",{org_id:activeOrgId,year:y,month:m}),
      ]);
      let staff = (e||[]).filter(x=>x.is_active!==false && x.status==="active" && x.id!==user.id);
      if(isBA) staff = staff.filter(x=>x.branch_id===user.branch_id);
      setEmps(staff); setList(a||[]);
    } catch(err) { notify(err.message,"error"); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ if(activeOrgId) load(); },[activeOrgId,month]);

  const emp = emps.find(x=>x.id===f.employee_id);
  const hourly = emp ? Number(emp.salary||0)/30/8 : 0;
  const suggest = f.type==="overtime" && Number(f.hours)>0 && hourly>0 ? Math.round(Number(f.hours)*hourly) : null;
  const meta = ADJ_TYPES.find(t=>t[0]===f.type);

  const save = async () => {
    if(!f.employee_id) { notify("Choose an employee","error"); return; }
    if(!(Number(f.amount)>0)) { notify("Enter an amount","error"); return; }
    if(!f.reason.trim()) { notify("Add a reason","error"); return; }
    setSaving(true);
    try {
      await POST("/api/salary-adjustments",{org_id:activeOrgId,employee_id:f.employee_id,type:f.type,amount:Number(f.amount),reason:f.reason.trim(),year:y,month:m});
      notify(`${meta[1]} recorded ✓`);
      setF(p=>({...p,amount:"",reason:"",hours:""})); load();
    } catch(err) { notify(err.message,"error"); }
    finally { setSaving(false); }
  };
  const remove = async (id) => {
    try { await fetchDelete(id); notify("Removed"); load(); } catch(err) { notify(err.message,"error"); }
  };
  const fetchDelete = (id) => DEL("/api/salary-adjustments/"+id);

  return(
    <div style={{padding:20}}>
      <PageTitle icon="banknote" title="Pay adjustments" sub={isBA?"Record overtime, penalties and performance deductions for your branch staff":"Overtime, penalties, performance and mistake deductions"}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:16,alignItems:"start"}}>
        <div style={{background:C.card,borderRadius:16,padding:18}}>
          <p style={{color:"#0f172a",fontWeight:700,fontSize:16,marginBottom:12}}>New entry</p>
          <label style={S.label}>Employee</label>
          <select style={S.select} value={f.employee_id} onChange={e=>set("employee_id",e.target.value)}>
            <option value="">Select employee…</option>
            {emps.map(x=><option key={x.id} value={x.id}>{x.name}{x.branch_name?` · ${x.branch_name}`:""}</option>)}
          </select>
          <label style={S.label}>Type</label>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
            {ADJ_TYPES.map(([k,l,sg,c])=>(
              <button key={k} onClick={()=>set("type",k)} style={{padding:"10px 8px",minHeight:44,borderRadius:12,cursor:"pointer",border:`1.5px solid ${f.type===k?c:"#cbd5e1"}`,background:f.type===k?`${c}14`:"#fff",color:f.type===k?c:"#334155",fontWeight:700,fontSize:13.5,textAlign:"left"}}>{sg} {l}</button>
            ))}
          </div>
          {f.type==="overtime"&&<>
            <label style={S.label}>Overtime hours (optional helper)</label>
            <input style={S.input} type="number" step="0.5" min="0" placeholder="e.g. 2.5" value={f.hours} onChange={e=>set("hours",e.target.value)}/>
            {suggest!=null&&<button onClick={()=>set("amount",String(suggest))} style={{...S.outline,marginBottom:10}}>Use {fmt(suggest)} ({f.hours}h × {fmt(Math.round(hourly))}/h)</button>}
          </>}
          <label style={S.label}>Amount (₹)</label>
          <input style={S.input} type="number" min="0" placeholder="0" value={f.amount} onChange={e=>set("amount",e.target.value)}/>
          <label style={S.label}>Reason</label>
          <input style={S.input} placeholder={f.type==="overtime"?"e.g. Sunday event cover":f.type==="performance"?"e.g. Missed daily target":"e.g. Wrong order packed"} value={f.reason} onChange={e=>set("reason",e.target.value)}/>
          <label style={S.label}>Applies to salary month</label>
          <input style={S.input} type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
          <button style={{...S.btn,opacity:saving?.6:1}} disabled={saving} onClick={save}>{saving?"Saving…":`Record ${meta[1].toLowerCase()}`}</button>
          <p style={{color:"#64748b",fontSize:12.5,marginTop:8}}>The employee sees this, with your name, in their salary breakdown.</p>
        </div>

        <div>
          <p style={{color:"#0f172a",fontWeight:700,fontSize:16,marginBottom:10}}>{MONTHS[m-1]} {y} entries</p>
          {loading?<Spinner/>:list.length===0?<Empty icon="📋" msg="No entries this month"/>:list.map(a=>{
            const add=["bonus","overtime"].includes(a.type); const c=add?"#4338ca":"#be123c";
            const canDel = !isBA || a.created_by===user.id;
            return(
              <div key={a.id} style={{background:C.card,borderRadius:14,padding:"12px 14px",marginBottom:8,display:"flex",alignItems:"center",gap:12,borderLeft:`4px solid ${c}`}}>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{color:"#0f172a",fontWeight:700,fontSize:14.5}}>{a.employee_name} <span style={{color:c,fontSize:12.5,fontWeight:700,background:`${c}14`,padding:"2px 8px",borderRadius:20,marginLeft:4}}>{(ADJ_TYPES.find(t=>t[0]===a.type)||[0,a.type])[1]}</span></p>
                  <p style={{color:"#475569",fontSize:13}}>{a.reason}{a.created_by_name?` · by ${a.created_by_name}`:""}</p>
                </div>
                <b style={{color:c,fontSize:15.5}}>{add?"+":"-"}{fmt(a.amount)}</b>
                {canDel&&<button aria-label="Delete entry" onClick={()=>remove(a.id)} style={{...S.iconBtn,color:"#be123c"}}><Ic n="trash-2"/></button>}
              </div>);
          })}
        </div>
      </div>
    </div>
  );
}

function CheckoutApprovals({user, notify, activeOrgId}) {
  const [rows, setRows] = useState([]);
  const [times, setTimes] = useState({});
  const load = () => GET("/api/checkout-requests",{org_id:activeOrgId,status:"pending"}).then(r=>setRows(r||[])).catch(()=>{});
  useEffect(()=>{ if(activeOrgId) load(); },[activeOrgId]);
  const act = async (r, action, waive) => {
    try {
      const res = await PATCH("/api/checkout-requests/"+r.id,{action,time:times[r.id]||r.requested_time,waive_penalty:!!waive});
      notify(action==="reject"?"Rejected":res.penalty?`Approved · ₹${res.penalty} penalty applied`:"Approved"); load();
    } catch(e) { notify(e.message,"error"); }
  };
  const [hist,setHist]=useState([]), [showH,setShowH]=useState(false);
  useEffect(()=>{ if(showH&&activeOrgId) GET("/api/checkout-requests",{org_id:activeOrgId,status:"decided"}).then(r=>setHist(r||[])).catch(()=>{}); },[showH,activeOrgId,rows.length]);
  const ty=new Date().getFullYear(), tm=new Date().getMonth()+1;
  const [bk,setBk]=useState({from:`${ty}-${pad(tm)}-01`,to:today(),use:"shift_end",time:"18:00",ign:true});
  const [bkInfo,setBkInfo]=useState(null), [showB,setShowB]=useState(false);
  const bkCall=async dry=>{
    try{
      const r=await POST("/api/attendance/bulk-close",{...bk,ignore_before:bk.ign,dry,org_id:activeOrgId});
      if(dry) setBkInfo(r); else { notify(`Closed ${r.closed} check-outs${r.ignored?` · ${r.ignored} older ignored`:""}`); setBkInfo(null); load(); }
    }catch(e){ notify(e.message,"error"); }
  };
  const bulkBox=(
    <div style={{padding:"12px 20px 0"}}>
      <button onClick={()=>setShowB(v=>!v)} style={{...S.outline,minHeight:38,marginRight:8}}>Bulk fix missing check-outs</button>
      {showB&&<div style={{marginTop:10,background:C.card,border:"1px solid #e2e8f0",borderRadius:14,padding:14,maxWidth:560}}>
        <p style={{color:"#475569",fontSize:13,marginBottom:10}}>Fills every open check-out in the date range. No penalty is charged. Anything older than "From" is ignored (stays as-is but stops blocking check-in).</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={S.label}>From</label><input style={S.input} type="date" value={bk.from} onChange={e=>setBk(p=>({...p,from:e.target.value}))}/></div>
          <div><label style={S.label}>To</label><input style={S.input} type="date" value={bk.to} onChange={e=>setBk(p=>({...p,to:e.target.value}))}/></div>
        </div>
        <label style={S.label}>Check-out time to set</label>
        <div style={{display:"flex",gap:8}}>
          <select style={{...S.select,flex:1}} value={bk.use} onChange={e=>setBk(p=>({...p,use:e.target.value}))}><option value="shift_end">Each person's shift end time</option><option value="time">Fixed time</option></select>
          {bk.use==="time"&&<input style={{...S.input,width:130}} type="time" value={bk.time} onChange={e=>setBk(p=>({...p,time:e.target.value}))}/>}
        </div>
        <label style={{display:"flex",gap:8,alignItems:"center",fontSize:13.5,color:"#0f172a",margin:"4px 0 10px"}}><input type="checkbox" checked={bk.ign} onChange={e=>setBk(p=>({...p,ign:e.target.checked}))}/> Ignore open check-outs before "From" (e.g. November)</label>
        {bkInfo&&<p style={{fontSize:13.5,fontWeight:700,color:"#b45309",marginBottom:8}}>Will set {bkInfo.will_close} check-outs{bk.ign?` · ignore ${bkInfo.will_ignore} older`:""}</p>}
        <div style={{display:"flex",gap:8}}>
          <button style={S.outline} onClick={()=>bkCall(true)}>Preview</button>
          <button style={{...S.btn,width:"auto",marginTop:0,padding:"0 18px"}} onClick={()=>{ if(window.confirm("Apply to all matching records?")) bkCall(false); }}>Apply</button>
        </div>
      </div>}
    </div>);
  const histBox=(
    <div style={{padding:"12px 20px 0"}}>
      <button onClick={()=>setShowH(v=>!v)} style={{...S.outline,minHeight:38}}>{showH?"Hide":"Show"} correction history</button>
      {showH&&<div style={{marginTop:10,background:C.card,border:"1px solid #e2e8f0",borderRadius:14,overflow:"hidden"}}>
        {hist.length===0&&<p style={{padding:14,color:"#475569",fontSize:13.5}}>No decisions yet.</p>}
        {hist.map(h=><div key={h.id} style={{padding:"10px 14px",borderBottom:"1px solid #f1f5f9",fontSize:13.5,color:"#0f172a"}}>
          <b>{h.employee_name}</b> · {h.date} · {h.status==="approved"?`out ${String(h.check_out_time||h.approved_time||"").slice(0,5)}`:"rejected"}
          <span style={{color:h.status==="approved"?"#b45309":"#be123c",fontWeight:700}}> · {h.status==="approved"?"Corrected":"Rejected"} by {h.decided_by_name||"—"}</span>
        </div>)}
      </div>}
    </div>);
  if(!rows.length) return <>{bulkBox}{histBox}</>;
  return(<>
{bulkBox}
    <div style={{padding:"20px 20px 0"}}>
      <h3 style={{color:"#0f172a",fontSize:17,fontWeight:700,marginBottom:10}}>Missed check-out approvals <span style={{background:"#be123c",color:"#fff",borderRadius:20,fontSize:12.5,padding:"1px 9px",marginLeft:6}}>{rows.length}</span></h3>
      {rows.map(r=>(
        <div key={r.id} style={{background:C.card,borderRadius:16,padding:16,marginBottom:10,borderLeft:"4px solid #be123c"}}>
          <p style={{color:"#0f172a",fontWeight:700,fontSize:15}}>{r.employee_name} <span style={{color:"#64748b",fontWeight:500,fontSize:13.5}}>· {r.designation}</span></p>
          <p style={{color:"#334155",fontSize:14,margin:"4px 0"}}>Forgot to check out on <b>{r.date}</b> · checked in {String(r.check_in_time).slice(0,5)}{r.shift_end?` · shift ends ${String(r.shift_end).slice(0,5)}`:""}</p>
          <p style={{color:"#475569",fontSize:13.5}}>Says they left at <b>{r.requested_time}</b>{r.reason?` — "${r.reason}"`:""}</p>
          <div style={{display:"flex",gap:8,alignItems:"center",marginTop:10,flexWrap:"wrap"}}>
            <input type="time" style={{...S.input,width:130,marginBottom:0}} value={times[r.id]||r.requested_time} onChange={e=>setTimes(p=>({...p,[r.id]:e.target.value}))}/>
            <button onClick={()=>act(r,"approve")} style={{...S.outline,background:"#4338ca",color:"#fff",border:"none"}}>Approve · ₹ penalty</button>
            <button onClick={()=>act(r,"approve",true)} style={S.outline}>Approve, waive penalty</button>
            <button onClick={()=>act(r,"reject")} style={{...S.outline,color:"#be123c",borderColor:"#fecdd3"}}>Reject</button>
          </div>
        </div>))}
    </div>
    {histBox}
  </>);
}

function ModeToggle({personalMode, setPersonalMode}) {
  return(
    <div style={{display:"flex",gap:6,padding:"8px 16px 0"}}>
      {[[false,"Admin panel","building-2"],[true,"My attendance","user"]].map(([v,l,ic])=>(
        <button key={l} onClick={()=>setPersonalMode(v)} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,minHeight:40,border:`1px solid ${personalMode===v?"#4338ca":"#e2e8f0"}`,borderRadius:12,cursor:"pointer",background:personalMode===v?"#4338ca":"#fff",color:personalMode===v?"#fff":"#334155",fontWeight:700,fontSize:13}}><Ic n={ic} size={16}/>{l}</button>
      ))}
    </div>
  );
}

function useWide() {
  const [w, setW] = useState(typeof window!=="undefined"?window.innerWidth:1200);
  useEffect(()=>{ const f=()=>setW(window.innerWidth); window.addEventListener("resize",f); return ()=>window.removeEventListener("resize",f); },[]);
  return w;
}

function AdminApp({user, notify, page, setPage, activeOrgId, setActiveOrgId, onLogout}) {
  const isSA=user.role==="super_admin", isOA=user.role==="org_admin", isBA=user.role==="branch_admin";
  const [personalMode, setPersonalMode] = useState(false);
  const lastIn = useRef({});
  const groups=[
    {id:"overview",label:"Overview",ic:"layout-dashboard",items:[
      ...(isSA?[{k:"sa_orgs",l:"Organisations",ic:"building-2"}]:[]),
      {k:"adm_home",l:"Dashboard",ic:"house"},{k:"adm_daily",l:"Live board",ic:"zap"},{k:"adm_calendar",l:"Calendar",ic:"calendar-days"}]},
    {id:"people",label:"People",ic:"users",items:[
      {k:"adm_staff",l:"Staff",ic:"users"},{k:"adm_hierarchy",l:"Hierarchy",ic:"landmark"},{k:"adm_shifts",l:"Shifts",ic:"clock"},
      ...(isSA||isOA?[{k:"adm_docs",l:"Documents",ic:"file-text"},{k:"adm_contracts",l:"Contracts",ic:"briefcase"}]:[])]},
    {id:"attendance",label:"Attendance",ic:"calendar-check",items:[
      {k:"adm_att_table",l:"Table",ic:"list-checks"},{k:"adm_override",l:"Override",ic:"sliders-horizontal"},
      {k:"adm_approvals",l:"Approvals",ic:"circle-check"},{k:"adm_leave_hist",l:"Leaves",ic:"notebook-pen"}]},
    {id:"payroll",label:"Payroll",ic:"wallet",items:[
      {k:"adm_reports",l:"Reports",ic:"chart-column"},
      {k:"adm_adjust",l:"Pay adjustments",ic:"banknote"},
      ...(isSA||isOA?[{k:"adm_advances",l:"Advances",ic:"credit-card"}]:[])]},
    {id:"setup",label:"Setup",ic:"settings",items:[
      ...(isBA?[]:[{k:"adm_settings",l:"Settings",ic:"settings"}]),{k:"adm_qr",l:"QR codes",ic:"qr-code"}]},
  ];
  const cur = groups.find(g=>g.items.some(i=>i.k===page)) || groups[0];
  lastIn.current[cur.id] = page;
  const pickGroup = g => setPage(g.items.some(i=>i.k===lastIn.current[g.id]) ? lastIn.current[g.id] : g.items[0].k);

  const pages={
    sa_orgs: <SuperAdminOrgs notify={notify} setActiveOrgId={setActiveOrgId} setPage={setPage} activeOrgId={activeOrgId}/>,
    adm_home: <AdminHome user={user} notify={notify} activeOrgId={activeOrgId} setPage={setPage}/>,
    adm_staff: <AdminStaff user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_docs: <div style={{padding:20}}><AdminDocuments user={user} notify={notify} activeOrgId={activeOrgId}/></div>,
    adm_contracts: <div style={{padding:20}}><AdminContracts user={user} notify={notify} activeOrgId={activeOrgId}/></div>,
    adm_shifts: <AdminShifts user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_override: <AdminOverride user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_approvals: <><CheckoutApprovals user={user} notify={notify} activeOrgId={activeOrgId}/><AdminApprovals user={user} notify={notify} activeOrgId={activeOrgId}/></>,
    adm_qr: <AdminQR notify={notify} activeOrgId={activeOrgId}/>,
    adm_reports: <AdminReports user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_adjust: <AdminAdjustments user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_edit: <AdminEditAtt user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_settings: <AdminSettings user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_att_table: <AdminAttendanceTable user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_leave_hist: <AdminLeaveHistory user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_daily: <AdminDailyBoard notify={notify} activeOrgId={activeOrgId}/>,
    adm_advances: <AdminAdvances user={user} notify={notify} activeOrgId={activeOrgId}/>,
    adm_calendar: <AttendanceCalendar user={user} notify={notify} isAdmin={true} activeOrgId={activeOrgId}/>,
    adm_hierarchy: <HierarchyTable user={user} notify={notify} activeOrgId={activeOrgId}/>,
  };
  const vw = useWide();
  const isDesktop = vw >= 1024;
  const wide = vw >= 1280;
  const curItem = cur.items.find(i=>i.k===page) || cur.items[0];
  const modeToggle = isBA && <ModeToggle personalMode={personalMode} setPersonalMode={setPersonalMode}/>;

  if(isDesktop) {
    return(
      <div style={{display:"flex",height:"100vh",overflow:"hidden"}}>
        <aside style={{width:wide?248:72,minWidth:wide?248:72,background:"linear-gradient(180deg,#1e2982,#141a5e)",borderRight:"1px solid rgba(255,255,255,.10)",display:"flex",flexDirection:"column",height:"100vh",position:"fixed",left:0,top:0,zIndex:20}}>
          <div style={{padding:wide?"20px 18px 14px":"20px 0 14px",display:"flex",alignItems:"center",gap:12,justifyContent:wide?"flex-start":"center"}}>
            <div style={{width:40,height:40,borderRadius:14,overflow:"hidden",flexShrink:0}}><LogoMark size={40}/></div>
            {wide&&<div><p style={{fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",color:"#eef2ff",fontWeight:700,fontSize:15,lineHeight:1.15}}>SmartAi Attendance</p><p style={{color:"#cbd5e1",fontSize:11.5}}>by 3SL Media Labs</p></div>}
          </div>
          <nav style={{flex:1,overflowY:"auto",padding:"4px 10px 10px"}} className="noscroll">
            {groups.map(g=>(
              <div key={g.id} style={{marginBottom:10}}>
                {wide?<p style={{color:"#9ca3af",fontSize:11.5,fontWeight:700,letterSpacing:1,textTransform:"uppercase",padding:"8px 10px 6px"}}>{g.label}</p>:<div style={{height:1,background:"rgba(255,255,255,.08)",margin:"6px 10px"}}/>}
                {g.items.map(it=>{const on=page===it.k; return(
                  <button key={it.k} onClick={()=>setPage(it.k)} title={it.l} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:wide?"10px 12px":"11px 0",justifyContent:wide?"flex-start":"center",minHeight:44,marginBottom:3,border:`1px solid ${on?"rgba(129,140,248,.45)":"transparent"}`,borderRadius:14,cursor:"pointer",background:on?"linear-gradient(135deg,rgba(99,102,241,.26),rgba(129,140,248,.14))":"transparent",color:on?"#e8fff6":"#d1d5db",fontWeight:on?800:600,fontSize:13.5,textAlign:"left"}}>
                    <span style={{color:on?"#a5b4fc":"#9ca3af",fontSize:18,display:"flex"}}><Ic n={it.ic}/></span>{wide&&<span>{it.l}</span>}
                  </button>);})}
              </div>
            ))}
          </nav>
          <div style={{padding:"12px 14px",borderTop:"1px solid rgba(255,255,255,.08)",display:"flex",alignItems:"center",gap:8,flexDirection:wide?"row":"column"}}>
            <Avatar name={user.name} size={36}/>
            {wide&&<div style={{flex:1,minWidth:0}}><p style={{color:"#eef2ff",fontWeight:700,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name}</p><p style={{color:"#cbd5e1",fontSize:11}}>{ROLE_CFG[user.role]?.label}</p></div>}
            <NotificationBell user={user}/>
            <button onClick={onLogout} aria-label="Log out" style={{background:"rgba(255,255,255,.08)",border:"1px solid rgba(255,255,255,.12)",borderRadius:10,width:36,height:36,cursor:"pointer",color:"#d1d5db",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}><Ic n="log-out"/></button>
          </div>
        </aside>
        <main style={{marginLeft:wide?248:72,flex:1,overflowY:"auto",height:"100vh"}}>
          <div style={{position:"sticky",top:0,zIndex:15,background:"rgba(255,255,255,.92)",backdropFilter:"blur(10px)",borderBottom:"1px solid #e2e8f0",padding:"14px 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:16}}><ErpBack/><div><p style={{color:"#64748b",fontSize:12.5,fontWeight:600}}>{cur.label}</p><h1 style={{color:"#0f172a",fontSize:22,fontWeight:700,letterSpacing:"-.2px"}}>{curItem.l}</h1></div></div>
            <p style={{color:"#475569",fontSize:13.5,fontWeight:600}}>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p>
          </div>
          {modeToggle}
          {personalMode&&isBA
            ? <BranchAdminPersonalView user={user} notify={notify} page={page} setPage={setPage}/>
            : <><div key={page} className="pg" style={{maxWidth:1400,margin:"0 auto",padding:"0 12px"}}>{pages[page]||pages.adm_home}</div></>}
        </main>
      </div>
    );
  }

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100vh",maxWidth:480,margin:"0 auto"}}>
      <TopBar user={user} onLogout={onLogout} orgId={activeOrgId}/>
      {modeToggle}
      {personalMode&&isBA
        ? <BranchAdminPersonalView user={user} notify={notify} page={page} setPage={setPage}/>
        : <>
            <GroupTabs items={cur.items} page={page} setPage={setPage}/>
            <div style={{flex:1,overflowY:"auto",paddingBottom:100}}><div key={page} className="pg">{pages[page]||pages.adm_home}</div></div>
            <GlassBottomNav groups={groups} activeGroup={cur.id} onPick={pickGroup}/>
          </>}
    </div>
  );
}


function SuperAdminOrgs({notify, setActiveOrgId, setPage, activeOrgId}) {
  const [defOrg,setDefOrg]=useState(()=>{try{return localStorage.getItem("saa_default_org");}catch{return null;}});
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({name:"",code:"",plan:"basic"});
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));

  const load = async () => { try { setOrgs(await GET("/api/orgs")||[]); } catch(e){notify(e.message,"error");} finally{setLoading(false);} };
  useEffect(()=>{load();},[]);

  const create = async () => {
    if(!form.name||!form.code){notify("Name and code required","error");return;}
    try { await POST("/api/orgs",form); notify("Organization created ✓"); setShowAdd(false); setForm({name:"",code:"",plan:"basic"}); load(); }
    catch(e){notify(e.message,"error");}
  };

  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:14}}>
        <p style={{color:"#475569",fontSize:13.5,fontWeight:600}}>{orgs.length} organisations · pick one to manage, star one to open automatically at login</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(380px,1fr))",gap:12,marginBottom:14}}>
      {orgs.map((org,i)=>{
        const isActive=org.id===activeOrgId;
        const isDef=defOrg===String(org.id);
        return(
          <div key={org.id} style={{background:"#fff",border:`1px solid ${isActive?"#4338ca":"#e2e8f0"}`,borderRadius:14,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 1px 2px rgba(15,23,42,.05)"}}>
            <div style={{width:40,height:40,minWidth:40,background:"#eef2ff",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,color:"#4338ca",fontSize:14}}>{org.code?.slice(0,2)}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{color:"#0f172a",fontWeight:700,fontSize:15,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{org.name}</p>
              <p style={{color:"#475569",fontSize:12.5}}>{org.code} · {org.employee_count||0} staff{isActive?" · active":""}</p>
            </div>
            <button title={isDef?"Default organisation (click to clear)":"Set as default at login"} aria-label="Set default organisation"
              onClick={()=>{try{if(isDef){localStorage.removeItem("saa_default_org");setDefOrg(null);notify("Default cleared");}else{localStorage.setItem("saa_default_org",String(org.id));setDefOrg(String(org.id));notify(`${org.name} will open at login`);}}catch{}}}
              style={{width:36,height:36,borderRadius:10,border:"1px solid #e2e8f0",background:isDef?"#fef3c7":"#fff",color:isDef?"#b45309":"#64748b",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="star" size={17}/></button>
            <button style={{height:36,padding:"0 16px",borderRadius:10,border:"none",background:isActive?"#e2e8f0":"#4338ca",color:isActive?"#0f172a":"#fff",fontWeight:700,fontSize:13.5,cursor:"pointer"}}
              onClick={()=>{setActiveOrgId(org.id);setPage("adm_home");notify(`Switched to ${org.name}`);}}>{isActive?"Open":"Switch"}</button>
          </div>
        );
      })}
      </div>
      {!showAdd?(
        <button onClick={()=>setShowAdd(true)} style={{height:40,padding:"0 18px",borderRadius:10,background:"#fff",border:"1px dashed #94a3b8",color:"#4338ca",fontWeight:700,cursor:"pointer"}}>+ Add organisation</button>
      ):(
        <div style={{background:C.card,borderRadius:20,padding:20,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
          <p style={{color:C.g800,fontWeight:700,fontSize:15,marginBottom:14}}>New organization</p>
          <label style={S.label}>Name</label><input style={S.input} placeholder="Company name" value={form.name} onChange={e=>f("name",e.target.value)}/>
          <label style={S.label}>Code</label><input style={S.input} placeholder="e.g. ACME" maxLength={6} value={form.code} onChange={e=>f("code",e.target.value.toUpperCase())}/>
          <label style={S.label}>Plan</label>
          <select style={S.select} value={form.plan} onChange={e=>f("plan",e.target.value)}>
            <option value="basic">Basic</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option>
          </select>
          <div style={{display:"flex",gap:10}}>
            <button style={{...S.btn,flex:1}} onClick={create}>Create</button>
            <button onClick={()=>setShowAdd(false)} style={{...S.outline,flex:1}}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminHome({user, notify, activeOrgId, setPage}) {
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [att, emps, appr] = await Promise.all([
        GET("/api/attendance",{date:today(),org_id:activeOrgId}),
        GET("/api/employees",{org_id:activeOrgId}),
        GET("/api/approvals",{org_id:activeOrgId}),
      ]);
      const rows=(att||[]).filter(r=>r.check_in_time);
      const uniq = f => new Set(rows.filter(f).map(r=>r.employee_id)).size;
      const staff=(emps||[]).filter(e=>e.role!=="super_admin"&&(e.status||"active")==="active");
      const checkedIn=uniq(()=>true);
      setStats({checkedIn, total:staff.length, late:uniq(r=>r.is_late), still:uniq(r=>!r.check_out_time), pendingApprovals:(appr||[]).length});
      setEmployees(staff);
    } catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const recordLeave = async (data) => {
    try { await POST("/api/leaves",{...data,org_id:activeOrgId}); notify("Leave recorded ✓"); }
    catch(e){notify(e.message,"error");}
  };

  if(loading) return <Spinner/>;
  const hr = new Date().getHours();
  const greet = hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  const quick=[["adm_staff","users","Staff","emerald"],["adm_att_table","list-checks","Attendance","sky"],["adm_reports","chart-column","Reports","violet"],["adm_daily","zap","Live board","amber"]];
  return(
    <div style={{padding:20}}>
      <div style={{background:"linear-gradient(135deg,#1e2982,#4338ca 62%,#4f46e5)",borderRadius:20,padding:22,marginBottom:16,position:"relative",overflow:"hidden",boxShadow:"0 10px 30px rgba(0,0,0,.18)"}}>
        <div style={{position:"absolute",top:-40,right:-30,width:160,height:160,background:"radial-gradient(circle,rgba(255,255,255,.28),transparent 70%)",borderRadius:"50%",}}/>
        <p style={{color:"rgba(255,255,255,.75)",fontSize:12.5,fontWeight:600}}>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</p>
        <h2 style={{color:"#fff",fontSize:23,fontWeight:700,margin:"4px 0",fontFamily:"'Inter','Segoe UI',system-ui,sans-serif"}}>{greet}, {user.name?.split(" ")[0]}</h2>
        <p style={{color:"rgba(255,255,255,.75)",fontSize:13}}>{ROLE_CFG[user.role]?.label} · live attendance today</p>
      </div>
      {stats&&(
        <div className="statgrid" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:12,marginBottom:16}}>
          <Tile label="Present" value={stats.checkedIn} sub={`of ${stats.total} staff`} tone="emerald" icon="circle-check"/>
          <Tile label="Absent" value={Math.max(0,stats.total-stats.checkedIn)} sub="not checked in" tone="rose" icon="circle-x"/>
          <Tile label="Late" value={stats.late} sub="arrived late" tone="amber" icon="alarm-clock"/>
          <Tile label="Still in" value={stats.still} sub="not checked out" tone="sky" icon="timer"/>
          <Tile label="Approvals" value={stats.pendingApprovals} sub="need action" tone="violet" icon="inbox" onClick={()=>setPage&&setPage("adm_approvals")}/>
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:20}}>
        {quick.map(([k,ic,l,t])=>{const c=TONES[t][0]; return(
          <button key={k} onClick={()=>setPage&&setPage(k)} style={{background:C.card,border:"1px solid #e2e8f0",borderRadius:18,padding:"12px 4px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:7,color:"#334155",fontWeight:700,fontSize:12}}>
            <span style={{width:36,height:36,borderRadius:12,background:`${c}22`,border:`1px solid ${c}55`,color:c,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}><Ic n={ic}/></span>{l}
          </button>);})}
      </div>
      <h3 style={{color:"#0f172a",fontSize:15,fontWeight:700,marginBottom:12}}>Mark leave / penalty</h3>
      <LeaveForm employees={employees} onSubmit={recordLeave}/>
    </div>
  );
}


function LeaveForm({employees, onSubmit}) {
  const [empId,setEmpId]=useState(""), [type,setType]=useState("casual"), [dt,setDt]=useState(today()), [reason,setReason]=useState("");
  return(
    <div style={{background:C.card,borderRadius:20,padding:20,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
      <select style={S.select} value={empId} onChange={e=>setEmpId(e.target.value)}>
        <option value="">Select employee</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
      </select>
      <select style={S.select} value={type} onChange={e=>setType(e.target.value)}>
        <option value="casual">Casual leave (paid within quota)</option><option value="leave">Normal leave (deducted)</option><option value="sick">Sick leave (paid within quota)</option><option value="half_day">Half Day</option><option value="unauthorized">Unauthorized leave</option><option value="noshow">No show</option>
      </select>
      <input style={S.input} type="date" value={dt} onChange={e=>setDt(e.target.value)}/>
      <input style={S.input} placeholder="Reason (optional)" value={reason} onChange={e=>setReason(e.target.value)}/>
      <button style={S.btn} onClick={()=>{if(!empId)return;onSubmit({employee_id:empId,date:dt,type,reason});setEmpId("");setReason("");}}>Record leave</button>
    </div>
  );
}

function resizePhoto(file, max=192){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onerror=()=>rej(new Error("Could not read image"));
    r.onload=()=>{ const im=new Image(); im.onerror=()=>rej(new Error("Not an image"));
      im.onload=()=>{ const k=Math.min(1,max/Math.min(im.width,im.height)); const w=Math.round(im.width*k),h=Math.round(im.height*k);
        const sq=Math.min(w,h), c=document.createElement("canvas"); c.width=c.height=sq;
        c.getContext("2d").drawImage(im,(w-sq)/2*-1,(h-sq)/2*-1,w,h); res(c.toDataURL("image/jpeg",0.8)); };
      im.src=r.result; };
    r.readAsDataURL(file);
  });
}
function PhotoPicker({empId, photo, g, size=64, notify, onDone, selfie}) {
  const [busy,setBusy]=useState(false);
  const pick=async e=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    setBusy(true);
    try{ const d=await resizePhoto(f); await POST("/api/employees/"+empId+"/photo",{photo:d}); onDone&&onDone(d); notify&&notify("Photo updated ✓"); }
    catch(err){ notify&&notify(err.message||"Upload failed","error"); }
    finally{ setBusy(false); e.target.value=""; }
  };
  const btn={display:"inline-flex",alignItems:"center",justifyContent:"center",minHeight:36,padding:"0 12px",borderRadius:10,border:"1px solid #cbd5e1",background:"#fff",color:"#0f172a",fontSize:13,fontWeight:600,cursor:"pointer"};
  return(
    <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
      <GenderAvatar g={g} size={size} photo={photo}/>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <label style={btn}>{busy?"Uploading…":"📷 Take selfie"}<input type="file" accept="image/*" capture="user" onChange={pick} style={{display:"none"}} disabled={busy}/></label>
        <label style={btn}>🖼 Upload photo<input type="file" accept="image/*" onChange={pick} style={{display:"none"}} disabled={busy}/></label>
      </div>
    </div>
  );
}

function GenderAvatar({g, size=44, photo}) {
  if(photo) return <img src={photo} alt="" style={{width:size,height:size,minWidth:size,borderRadius:"50%",objectFit:"cover",border:`2px solid ${g==="female"?"#db2777":g==="male"?"#2563eb":"#64748b"}`,display:"inline-block"}}/>;
  const c = g==="female" ? "#db2777" : g==="male" ? "#2563eb" : "#64748b";
  const bg = g==="female" ? "#fce7f3" : g==="male" ? "#dbeafe" : "#e2e8f0";
  return(
    <span title={g==="female"?"Female":g==="male"?"Male":"Gender not set"} style={{width:size,height:size,minWidth:size,borderRadius:"50%",background:bg,border:`2px solid ${c}`,display:"inline-flex",overflow:"hidden",flexShrink:0}}>
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        {g==="female"&&<path d="M18 58 C13 36 14 9 32 6 C50 9 51 36 46 58Z" fill={c}/>}
        <path d="M5 66 C5 50 18 45 32 45 C46 45 59 50 59 66Z" fill={c}/>
        <path d="M24 45.5 C26 53 38 53 40 45.5 C37 44.5 27 44.5 24 45.5Z" fill="#fff"/>
        {g!=="female"&&<><circle cx="19.5" cy="28" r="2.7" fill="#fff" stroke={c} strokeWidth="1.6"/><circle cx="44.5" cy="28" r="2.7" fill="#fff" stroke={c} strokeWidth="1.6"/></>}
        <ellipse cx="32" cy="28" rx="12" ry="15" fill="#fff" stroke={c} strokeWidth="1.6"/>
        {g==="female"
          ? <path d="M20 27 C20 12 44 12 44 27 C40 20 35 18 30 18 C26 19 22 22 20 27Z" fill={c}/>
          : <path d="M20 26 C17 11 27 5 34 8 C39 5 47 11 44 26 C42 20 38 17 32 18 C26 18 22 20 20 26Z" fill={c}/>}
      </svg>
    </span>
  );
}
function AdminStaff({user, notify, activeOrgId}) {
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState("list");
  const [selected, setSelected] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterBranch, setFilterBranch] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("current");
  const [histEmp, setHistEmp] = useState(null);
  const [modal, setModal] = useState(null);

  const load = async () => {
    try {
      const [e,b,s,cat] = await Promise.all([GET("/api/employees",{org_id:activeOrgId,include_inactive:1}),GET("/api/branches",{org_id:activeOrgId}),GET("/api/shifts",{org_id:activeOrgId}),GET("/api/job-categories",{org_id:activeOrgId})]);
      setEmployees(e||[]); setBranches(b||[]); setShifts(s||[]); setCategories(cat||[]);
    } catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };

  const reinstate = async (emp) => {
    try { await PATCH(`/api/employees/${emp.id}/reinstate`,{org_id:activeOrgId}); notify(`${emp.name} is active again ✓`); load(); }
    catch(e){notify(e.message,"error");}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const isGone = e => e.is_active===false || ["terminated","relieved","absconded","suspended"].includes(e.status);
  let base = employees.filter(e=>e.role!=="super_admin");
  if(user.role==="branch_admin") base=base.filter(e=>e.branch_id===user.branch_id);
  const cnt = {current:base.filter(e=>!isGone(e)).length, inactive:base.filter(isGone).length, all:base.length};
  let list = base;
  if(view==="current") list=list.filter(e=>!isGone(e));
  if(view==="inactive") list=list.filter(isGone);
  if(filterStatus!=="all") list=list.filter(e=>(e.is_active===false&&filterStatus==="removed")||e.status===filterStatus);
  if(filterBranch!=="all") list=list.filter(e=>e.branch_id===filterBranch);
  if(search) list=list.filter(e=>e.name?.toLowerCase().includes(search.toLowerCase())||e.phone?.includes(search));
  const canManage = user.role==="super_admin"||user.role==="org_admin";
  const fdate = d => d ? String(d).slice(0,10) : "—";

  const changeStatus = async (emp, newStatus, reason, effectiveDate) => {
    try {
      await PATCH(`/api/employees/${emp.id}`,{status:newStatus,relieving_date:effectiveDate,relieving_reason:reason});
      await POST("/api/status-history",{employee_id:emp.id,org_id:activeOrgId,old_status:emp.status,new_status:newStatus,reason,effective_date:effectiveDate});
      notify(`${emp.name} — ${STATUS_CFG[newStatus]?.label} ✓`); load();
    } catch(e){notify(e.message,"error");}
  };

  const deleteEmp = async (emp) => {
    if(!window.confirm(`Delete ${emp.name}? This cannot be undone.`)) return;
    try { await PATCH(`/api/employees/${emp.id}`,{is_active:false}); notify("Staff removed"); load(); }
    catch(e){notify(e.message,"error");}
  };

  if(loading) return <Spinner/>;
  const roleRank={org_admin:0,branch_admin:1,employee:2};
  const byB={}; list.forEach(e=>{const k=e.branch_id||"none";(byB[k]=byB[k]||[]).push(e);});
  const groups=Object.entries(byB).map(([k,arr])=>({id:k,name:(branches.find(b=>b.id===k)||{}).name||"No branch",
    arr:arr.sort((x,y)=>(roleRank[x.role]??3)-(roleRank[y.role]??3)||String(x.name).localeCompare(String(y.name)))})).sort((x,y)=>x.name.localeCompare(y.name));
  const GC={male:"#1d4ed8",female:"#be185d"};
  const saveStaff=async(data)=>{
    try{
      if(modal&&modal.emp) await PATCH(`/api/employees/${modal.emp.id}`,data);
      else await POST("/api/employees",{...data,org_id:activeOrgId});
      notify(modal&&modal.emp?"Staff updated ✓":"Staff added ✓"); load(); setModal(null);
    }catch(e){notify(e.message,"error");}
  };
  const dot=(e)=>{
    const gone=isGone(e), g=e.gender, c=GC[g]||"#94a3b8";
    const ini=(e.name||"?").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
    return(
      <button key={e.id} onClick={()=>setModal({emp:e})} title={`${e.name} · ${e.designation||""}`}
        style={{width:76,background:"transparent",border:"none",padding:"2px 0",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:4,opacity:gone?.55:1,filter:gone?"grayscale(.8)":"none"}}>
        <GenderAvatar g={g} size={54} photo={e.photo}/>
        <span style={{fontSize:12,fontWeight:600,color:"#0f172a",lineHeight:1.2,textAlign:"center",maxWidth:76,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{e.name}</span>
      </button>);
  };
  const me=modal&&modal.emp, mg=me&&me.gender, mgone=me&&isGone(me);
  const msc=me?(me.is_active===false?{label:"Removed",color:"#b91c1c",bg:"#fee2e2"}:(STATUS_CFG[me.status||"active"]||STATUS_CFG.active)):null;
  return(
    <div style={{padding:"14px 16px"}}>
      <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:12}}>
        <div style={{display:"flex",background:"#e2e8f0",borderRadius:12,padding:3}}>
          {[["current","Current",cnt.current],["inactive","Inactive",cnt.inactive],["all","All",cnt.all]].map(([k,l,n])=>(
            <button key={k} onClick={()=>{setView(k);setFilterStatus("all");}} style={{border:"none",borderRadius:9,padding:"7px 12px",cursor:"pointer",fontWeight:700,fontSize:12.5,background:view===k?"#fff":"transparent",color:view===k?"#4338ca":"#475569",boxShadow:view===k?"0 1px 3px rgba(15,23,42,.15)":"none"}}>{l} {n}</button>))}
        </div>
        <input style={{...S.input,marginBottom:0,flex:"0 1 190px",height:38,padding:"0 12px"}} placeholder="Search name or phone" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select style={{...S.select,marginBottom:0,width:150,height:38,padding:"0 10px",fontSize:13}} value={filterBranch} onChange={e=>setFilterBranch(e.target.value)}>
          <option value="all">All branches</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select style={{...S.select,marginBottom:0,width:130,height:38,padding:"0 10px",fontSize:13}} value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
          <option value="all">All status</option>{Object.entries(STATUS_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}<option value="removed">Removed</option>
        </select>
        <span style={{flex:1}}/>
        <span style={{fontSize:12.5,color:"#475569",fontWeight:600,display:"flex",gap:10}}><span style={{color:"#1d4ed8"}}>♂ Male</span><span style={{color:"#be185d"}}>♀ Female</span></span>
        <button style={{...S.btn,width:"auto",marginTop:0,padding:"0 16px",height:38,fontSize:13.5}} onClick={()=>setModal({emp:null})}>+ Add staff</button>
      </div>

      <div style={{position:"relative",paddingLeft:24}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"#0f172a",color:"#fff",borderRadius:10,padding:"6px 12px",fontWeight:700,fontSize:13.5,marginLeft:-24}}><Ic n="building-2" size={15}/>Organisation<span style={{background:"rgba(255,255,255,.18)",borderRadius:20,padding:"0 8px",fontSize:12}}>{list.length}</span></div>
        <div style={{position:"absolute",left:7,top:30,bottom:20,width:2,background:"#cbd5e1"}}/>
        {groups.map(g=>(
          <div key={g.id} style={{position:"relative",marginTop:12}}>
            <div style={{position:"absolute",left:-17,top:16,width:17,height:2,background:"#cbd5e1"}}/>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"#fff",border:"1px solid #cbd5e1",color:"#0f172a",borderRadius:10,padding:"5px 12px",fontWeight:700,fontSize:13.5}}><Ic n="landmark" size={15}/>{g.name}<span style={{background:"#e2e8f0",borderRadius:20,padding:"0 8px",fontSize:12}}>{g.arr.length}</span></div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"8px 6px",marginTop:8,paddingLeft:6}}>{g.arr.map(dot)}</div>
          </div>))}
        {list.length===0&&<Empty icon="👥" msg={view==="inactive"?"No terminated, suspended or removed staff":"No staff found"}/>}
      </div>

      {modal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:12}} onClick={()=>setModal(null)}>
          <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:18,width:"100%",maxWidth:780,maxHeight:"92vh",overflowY:"auto",padding:20,boxShadow:"0 24px 60px rgba(0,0,0,.35)",animation:"fadeUp .25s ease"}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12,flexWrap:"wrap"}}>
              {me?<GenderAvatar g={mg} size={48} photo={me.photo}/>:null}
              <div style={{flex:1,minWidth:160}}>
                <p style={{fontWeight:700,fontSize:17,color:"#0f172a"}}>{me?me.name:"Add new staff"}</p>
                {me&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:4}}>
                  {mg&&<span style={{background:`${GC[mg]}18`,color:GC[mg],border:`1px solid ${GC[mg]}55`,fontSize:12,fontWeight:700,padding:"1px 9px",borderRadius:20}}>{mg==="female"?"♀ Female":"♂ Male"}</span>}
                  <span style={{background:msc.bg,color:msc.color,fontSize:12,fontWeight:700,padding:"1px 9px",borderRadius:20}}>{msc.label}</span>
                  <span style={{background:"#f1f5f9",color:"#334155",fontSize:12,fontWeight:700,padding:"1px 9px",borderRadius:20}}>{ROLE_CFG[me.role]?.label}</span>
                  <span style={{color:"#475569",fontSize:12.5}}>{me.designation||""}{me.branch_name?` · ${me.branch_name}`:""}</span>
                </div>}
              </div>
              {me&&<div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <button style={{...S.outline,padding:"0 12px",height:36,fontSize:12.5}} onClick={()=>setHistEmp(me)}>History</button>
                {!mgone&&<StatusBtn emp={me} onChange={async(...a)=>{await changeStatus(...a);setModal(null);}}/>}
                {mgone&&canManage&&<button style={{...S.btn,width:"auto",marginTop:0,padding:"0 12px",height:36,fontSize:12.5}} onClick={async()=>{await reinstate(me);setModal(null);}}>Reinstate</button>}
                {!mgone&&canManage&&<button onClick={async()=>{await deleteEmp(me);setModal(null);}} style={{...S.outline,padding:"0 12px",height:36,fontSize:12.5,borderColor:"#fecdd3",color:"#be123c"}}>Delete</button>}
              </div>}
              <button onClick={()=>setModal(null)} style={{...S.iconBtn}} aria-label="Close">✕</button>
            </div>
            <StaffForm key={me?me.id:"new"} emp={me} branches={branches} shifts={shifts} categories={categories} activeOrgId={activeOrgId} user={user} notify={notify} onSave={saveStaff} onCancel={()=>setModal(null)}/>
          </div>
        </div>)}
      {histEmp&&<StaffHistory emp={histEmp} activeOrgId={activeOrgId} onClose={()=>setHistEmp(null)}/>}
    </div>
  );
}

function StaffHistory({emp, activeOrgId, onClose}) {
  const [month,setMonth]=useState(()=>{const n=new Date();return `${n.getFullYear()}-${pad(n.getMonth()+1)}`;});
  const [rows,setRows]=useState(null);
  const [leaves,setLeaves]=useState([]);
  useEffect(()=>{
    const [y,m]=month.split("-").map(Number);
    const from=`${y}-${pad(m)}-01`, to=`${y}-${pad(m)}-${pad(new Date(y,m,0).getDate())}`;
    setRows(null);
    Promise.all([
      GET("/api/attendance",{from,to,employee_id:emp.id,org_id:activeOrgId}),
      GET("/api/leaves",{from,to,employee_id:emp.id,org_id:activeOrgId}).catch(()=>[]),
    ]).then(([at,lv])=>{
      setRows((at||[]).filter(r=>r.employee_id===emp.id).sort((p,q)=>String(p.date).localeCompare(String(q.date))));
      setLeaves((lv||[]).filter(x=>x.employee_id===emp.id));
    }).catch(()=>setRows([]));
  },[month,emp.id]);
  const present=(rows||[]).filter(r=>r.check_in_time).length;
  const late=(rows||[]).filter(r=>r.is_late).length;
  const mins=(rows||[]).reduce((t,r)=>t+(Number(r.worked_mins)||0),0);
  const t5=v=>v?String(v).slice(0,5):"—";
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:300}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:"24px 24px 0 0",padding:20,width:"100%",maxWidth:520,maxHeight:"88vh",overflowY:"auto",animation:"slideUp .3s ease",border:`1px solid ${C.g200}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div><p style={{color:C.gr900,fontWeight:700,fontSize:17}}>{emp.name}</p><p style={{color:C.gr500,fontSize:12}}>{emp.designation} · {emp.branch_name} · 📱 {emp.phone}</p></div>
          <button onClick={onClose} style={S.iconBtn} aria-label="Close">✕</button>
        </div>
        <input style={S.input} type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12}}>
          {[["Present",present,"#15803d"],["Late",late,"#b45309"],["Leaves",leaves.length,"#6d28d9"],["Hours",Math.floor(mins/60),"#1d4ed8"]].map(([l,v,c])=>(
            <div key={l} style={{background:C.g50,borderRadius:12,padding:"10px 6px",textAlign:"center"}}><p style={{color:c,fontSize:20,fontWeight:700}}>{v}</p><p style={{color:C.gr500,fontSize:12}}>{l}</p></div>
          ))}
        </div>
        {rows===null&&<Spinner/>}
        {rows&&rows.length===0&&<p style={{color:C.gr500,fontSize:13,textAlign:"center",padding:16}}>No attendance records this month</p>}
        {rows&&rows.map(r=>(
          <div key={r.id||r.date+String(r.slot)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${C.g200}`,fontSize:13}}>
            <span style={{color:C.gr900,fontWeight:700}}>{String(r.date).slice(5)}</span>
            <span style={{color:C.gr700}}>▶ {t5(r.check_in_time)} &nbsp; ⏹ {t5(r.check_out_time)}</span>
            {r.is_late?<span style={{color:"#b45309",fontWeight:700,fontSize:12}}>Late {r.late_mins||""}m</span>:<span style={{color:"#15803d",fontWeight:700,fontSize:12}}>On time</span>}
          </div>
        ))}
        {leaves.length>0&&<div style={{marginTop:12}}>{leaves.map(l=>(<p key={l.id||l.date+l.type} style={{color:C.gr700,fontSize:12,padding:"4px 0"}}>🗓 {String(l.date).slice(0,10)} · {l.type}{l.reason?` — ${l.reason}`:""}</p>))}</div>}
      </div>
    </div>
  );
}

function StatusBtn({emp, onChange}) {
  const [show,setShow]=useState(false);
  const [ns,setNs]=useState(emp.status||"active");
  const [reason,setReason]=useState("");
  const [date,setDate]=useState(today());
  const sc=STATUS_CFG[emp.status||"active"]||STATUS_CFG.active;
  return(
    <>
      <button onClick={()=>setShow(true)} style={{...S.outline,flex:1,padding:"8px",fontSize:12,borderColor:sc.color,color:sc.color,whiteSpace:"nowrap"}}>🔄 Status</button>
      {show&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:200}}>
          <div style={{background:C.card,borderRadius:"24px 24px 0 0",padding:24,width:"100%",maxWidth:480,animation:"slideUp .3s ease"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <p style={{color:C.g800,fontWeight:700,fontSize:17}}>Status — {emp.name}</p>
              <button onClick={()=>setShow(false)} style={S.iconBtn}>✕</button>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
              {Object.entries(STATUS_CFG).map(([k,v])=>(
                <button key={k} onClick={()=>setNs(k)} style={{background:ns===k?v.bg:"transparent",border:`1.5px solid ${ns===k?v.color:C.gr300}`,borderRadius:20,padding:"6px 14px",color:ns===k?v.color:C.gr500,fontWeight:700,fontSize:13,cursor:"pointer"}}>{v.label}</button>
              ))}
            </div>
            {ns!=="active"&&<><label style={S.label}>Effective date</label><input style={S.input} type="date" value={date} onChange={e=>setDate(e.target.value)}/><label style={S.label}>Reason</label><input style={S.input} placeholder="Reason" value={reason} onChange={e=>setReason(e.target.value)}/></>}
            <button style={S.btn} onClick={()=>{onChange(emp,ns,reason,date);setShow(false);}}>Apply</button>
          </div>
        </div>
      )}
    </>
  );
}

function StaffForm({emp, branches, shifts, categories, activeOrgId, user, notify, onSave, onCancel}) {
  const isEdit=!!emp;
  const [f,setF]=useState({
    name:emp?.name||"",phone:emp?.phone||"",password:"",branch_id:emp?.branch_id||branches[0]?.id||"",
    role:emp?.role||"employee",designation:emp?.designation||"",salary:emp?.salary||"",
    default_shift_id:emp?.default_shift_id||"",manager_id:emp?.manager_id||"",
    date_of_joining:emp?.date_of_joining?String(emp.date_of_joining).split('T')[0]:today(),employee_code:emp?.employee_code||"",
    job_category_id:emp?.job_category_id||"",is_field:!!emp?.is_field,gender:emp?.gender||"",
    aadhaar_no:emp?.aadhaar_no||"",blood_group:emp?.blood_group||"",address:emp?.address||"",emergency_contact_name:emp?.emergency_contact_name||"",emergency_contact_no:emp?.emergency_contact_no||"",proxy_ok:!!emp?.proxy_ok,kiosk_ok:!!emp?.kiosk_ok,
  });
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const [roleList,setRoleList]=useState([]);
  const [photo,setPhoto]=useState(emp?.photo||null);
  const loadRoles=()=>GET("/api/staff-roles",{org_id:activeOrgId}).then(r=>setRoleList([...(r.roles||[]).map(x=>x.name),...(r.used||[])])).catch(()=>{});
  useEffect(()=>{ loadRoles(); },[activeOrgId]);
  const addRole=async()=>{
    const n=(window.prompt?window.prompt("New role name (e.g. Chef, Cashier, Delivery Partner)"):"")||"";
    if(!n.trim()) return;
    try{ const r=await POST("/api/staff-roles",{name:n.trim(),org_id:activeOrgId}); await loadRoles(); set("designation",r.name); }
    catch(e){ notify(e.message,"error"); }
  };
  const roleOpts=Array.from(new Set([...(roleList||[]),...(f.designation?[f.designation]:[])]));
  const inp=(k,label,t="text")=><div key={k}><label style={S.label}>{label}</label><input style={S.input} type={t} placeholder={label} value={f[k]} onChange={e=>set(k,e.target.value)}/></div>;
  const gbtn=(v,label,c)=><button key={v} type="button" onClick={()=>set("gender",f.gender===v?"":v)} style={{flex:1,minHeight:42,borderRadius:12,cursor:"pointer",fontWeight:700,fontSize:14,border:`1.5px solid ${f.gender===v?c:"#cbd5e1"}`,background:f.gender===v?`${c}16`:"#fff",color:f.gender===v?c:"#475569"}}>{label}</button>;
  return(
    <div>
      {isEdit&&<div style={{marginBottom:12}}><PhotoPicker empId={emp.id} photo={photo} g={f.gender} size={56} notify={notify} onDone={d=>{setPhoto(d);emp.photo=d;}}/></div>}
      <label style={S.label}>Gender</label>
      <div style={{display:"flex",gap:8,marginBottom:12,maxWidth:360}}>{gbtn("male","♂  Male","#1d4ed8")}{gbtn("female","♀  Female","#be185d")}</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",columnGap:14}}>
        {inp("name","Full Name")}{inp("phone","Phone Number","tel")}<div><label style={S.label}>Role / Designation</label>
          <div style={{display:"flex",gap:6}}>
            <select style={{...S.select,flex:1}} value={f.designation} onChange={e=>set("designation",e.target.value)}>
              <option value="">Select role</option>{roleOpts.map(r=><option key={r} value={r}>{r}</option>)}
            </select>
            <button type="button" onClick={addRole} title="Create new role" style={{minHeight:42,padding:"0 12px",borderRadius:10,border:"1px solid #cbd5e1",background:"#fff",fontWeight:700,cursor:"pointer",marginBottom:12}}>+ New</button>
          </div></div>{inp("salary","Monthly Salary (₹)","number")}
        {inp("employee_code","Employee Code")}{inp("date_of_joining","Date of Joining","date")}
        <label style={{gridColumn:"1 / -1",display:"flex",alignItems:"center",gap:10,padding:"4px 0 10px",cursor:"pointer",color:"#334155",fontSize:14,fontWeight:600}}><input type="checkbox" checked={!!f.proxy_ok} onChange={e=>set("proxy_ok",e.target.checked)}/> No phone — colleagues in this branch can mark attendance for this person</label>
        <label style={{gridColumn:"1 / -1",display:"flex",alignItems:"center",gap:10,padding:"0 0 10px",cursor:"pointer",color:"#334155",fontSize:14,fontWeight:600}}><input type="checkbox" checked={!!f.kiosk_ok} onChange={e=>set("kiosk_ok",e.target.checked)}/> Approved to mark attendance on the store computer (selfie)</label>
        {inp("aadhaar_no","Aadhaar Number (12 digits)")}
        <div><label style={S.label}>Blood Group</label>
          <select style={S.select} value={f.blood_group} onChange={e=>set("blood_group",e.target.value)}>
            <option value="">Select</option>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(b=><option key={b} value={b}>{b}</option>)}
          </select></div>
        {inp("emergency_contact_name","Emergency Contact Name")}{inp("emergency_contact_no","Emergency Contact No","tel")}
        <div style={{gridColumn:"1 / -1"}}><label style={S.label}>Address</label>
          <textarea style={{...S.input,minHeight:70,resize:"vertical",fontFamily:"inherit"}} value={f.address} onChange={e=>set("address",e.target.value)} placeholder="House, street, city, PIN"/></div>
        {!isEdit&&<div><label style={S.label}>Password</label><input style={S.input} type="password" placeholder="Default password" value={f.password} onChange={e=>set("password",e.target.value)}/></div>}
        <div><label style={S.label}>Branch</label>
          <select style={S.select} value={user.role==="branch_admin"?user.branch_id:f.branch_id} disabled={user.role==="branch_admin"} onChange={e=>set("branch_id",e.target.value)}>{branches.filter(b=>user.role!=="branch_admin"||b.id===user.branch_id).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
        <div><label style={S.label}>Role</label>
          <select style={S.select} value={f.role} onChange={e=>set("role",e.target.value)}>
            <option value="employee">Employee</option>{user.role!=="branch_admin"&&<option value="branch_admin">Branch Admin</option>}
            {(user.role==="super_admin"||user.role==="org_admin")&&<option value="org_admin">Org Admin</option>}
          </select></div>
        <div><label style={S.label}>Job Category</label>
          <select style={S.select} value={f.job_category_id} onChange={e=>set("job_category_id",e.target.value)}>
            <option value="">No category assigned</option>
            {(categories||[]).map(c=><option key={c.id} value={c.id}>{c.name} · {c.sunday_off?"Sun off":"7-day"} · CL:{c.cl_per_month} SL:{c.sl_per_month}</option>)}
          </select></div>
        <div><label style={S.label}>Default Shift</label>
          <select style={S.select} value={f.default_shift_id} onChange={e=>set("default_shift_id",e.target.value)}>
            <option value="">None</option>{shifts.map(s=><option key={s.id} value={s.id}>{s.name} · {s.start_time?.slice(0,5)}–{s.end_time?.slice(0,5)}</option>)}
          </select></div>
      </div>
      <label style={{display:"flex",alignItems:"center",gap:10,padding:"4px 0 14px",cursor:"pointer",color:"#334155",fontSize:14,fontWeight:600}}><input type="checkbox" checked={!!f.is_field} onChange={e=>set("is_field",e.target.checked)}/> Field staff (check in at store, check out from anywhere)</label>
      <div style={{display:"flex",gap:10,maxWidth:480}}>
        <button style={{...S.btn,flex:1}} onClick={()=>{ const ad=String(f.aadhaar_no||"").replace(/\s/g,""); if(ad&&!/^\d{12}$/.test(ad)){ notify("Aadhaar must be 12 digits","error"); return; } onSave(user.role==="branch_admin"?{...f,branch_id:user.branch_id,role:"employee"}:f); }}>{isEdit?"Save changes":"Add staff"}</button>
        <button onClick={onCancel} style={{...S.outline,flex:1}}>Cancel</button>
      </div>
      {isEdit&&<ResetPasswordBox empId={emp.id} empName={emp.name} notify={notify}/>}
      {isEdit&&(user.role==="super_admin"||user.role==="org_admin")&&<DeviceResetBox empId={emp.id} empName={emp.name} notify={notify}/>}
    </div>
  );
}

function AdminShifts({user, notify, activeOrgId}) {
  const [shifts,setShifts]=useState([]), [employees,setEmployees]=useState([]), [schedules,setSchedules]=useState([]);
  const [tab,setTab]=useState("templates");
  const [selEmp,setSelEmp]=useState(""), [selShift,setSelShift]=useState(""), [from,setFrom]=useState(today());
  const [to,setTo]=useState(()=>{const d=new Date();d.setDate(d.getDate()+6);return d.toISOString().split("T")[0];});
  const [skipSun,setSkipSun]=useState(true), [pattern,setPattern]=useState("same");
  const [rotation,setRotation]=useState(["","","","","",""]);
  const [tmName,setTmName]=useState(""), [tmStart,setTmStart]=useState("09:00"), [tmEnd,setTmEnd]=useState("18:00"), [tmBreak,setTmBreak]=useState(60), [tmColor,setTmColor]=useState("#1d4ed8");
  const [loading,setLoading]=useState(true);
  const canEdit=["super_admin","org_admin","branch_admin"].includes(user.role);

  const load=async()=>{
    try{const[s,e]=await Promise.all([GET("/api/shifts",{org_id:activeOrgId}),GET("/api/employees",{org_id:activeOrgId})]);setShifts(s||[]);setEmployees((e||[]).filter(x=>x.role!=="super_admin"&&(x.status||"active")==="active"));}
    catch(e){notify(e.message,"error");}finally{setLoading(false);}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const addTemplate=async()=>{
    if(!tmName){notify("Enter shift name","error");return;}
    try{await POST("/api/shifts",{org_id:activeOrgId,name:tmName,start_time:tmStart,end_time:tmEnd,break_mins:Number(tmBreak),color:tmColor});notify("Shift added ✓");setTmName("");load();}
    catch(e){notify(e.message,"error");}
  };

  const applyBulk=async()=>{
    if(!selEmp){notify("Select employee","error");return;}
    try{
      const rot=pattern==="rotate"?rotation.filter(Boolean):null;
      await POST("/api/schedules/bulk",{employee_id:selEmp,shift_id:selShift||null,from,to,skip_sundays:skipSun,rotation:rot,org_id:activeOrgId});
      notify("Schedule applied ✓");
    }catch(e){notify(e.message,"error");}
  };

  let filteredEmps=user.role==="branch_admin"?employees.filter(e=>e.branch_id===user.branch_id):employees;

  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>Shifts</h2>
      <TabBar tabs={[["templates","📋 Templates"],["schedule","📅 Schedule"]]} active={tab} onChange={setTab}/>
      {tab==="templates"&&(
        <div className="split">
          <div className="cardgrid">{shifts.map(sh=><div key={sh.id} style={{background:C.card,borderRadius:16,padding:"14px 16px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:`0 2px 8px rgba(15,23,42,.10)`,borderLeft:`4px solid ${sh.color}`}}>
            <div><p style={{color:C.gr900,fontWeight:700}}>{sh.name}</p><p style={{color:C.gr500,fontSize:13}}>{sh.start_time?.slice(0,5)}–{sh.end_time?.slice(0,5)} · {sh.break_mins}m break</p></div>
            <div style={{width:14,height:14,borderRadius:"50%",background:sh.color}}/>
          </div>)}</div>
          {canEdit&&(
            <div className="narrowcard" style={{background:C.card,borderRadius:16,padding:16,border:"1px solid #e2e8f0"}}>
              <p style={{color:C.g800,fontWeight:700,marginBottom:12}}>Add shift template</p>
              <input style={S.input} placeholder="Shift name" value={tmName} onChange={e=>setTmName(e.target.value)}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><label style={S.label}>Start</label><input style={S.input} type="time" value={tmStart} onChange={e=>setTmStart(e.target.value)}/></div>
                <div><label style={S.label}>End</label><input style={S.input} type="time" value={tmEnd} onChange={e=>setTmEnd(e.target.value)}/></div>
              </div>
              <label style={S.label}>Break (mins)</label><input style={S.input} type="number" value={tmBreak} onChange={e=>setTmBreak(e.target.value)}/>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                {["#d97706","#1d4ed8","#6d28d9","#4338ca","#4f46e5","#dc2626","#be185d"].map(c=>(
                  <button key={c} onClick={()=>setTmColor(c)} style={{width:28,height:28,borderRadius:"50%",background:c,border:tmColor===c?`3px solid ${C.g800}`:"3px solid transparent",cursor:"pointer"}}/>
                ))}
              </div>
              <button style={S.btn} onClick={addTemplate}>Add template</button>
            </div>
          )}
        </div>
      )}
      {tab==="schedule"&&canEdit&&(
        <div className="narrowcard" style={{background:C.card,borderRadius:16,padding:16,border:"1px solid #e2e8f0"}}>
          <label style={S.label}>Employee</label>
          <select style={S.select} value={selEmp} onChange={e=>setSelEmp(e.target.value)}>
            <option value="">Select employee</option>{filteredEmps.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div><label style={S.label}>From</label><input style={S.input} type="date" value={from} onChange={e=>setFrom(e.target.value)}/></div>
            <div><label style={S.label}>To</label><input style={S.input} type="date" value={to} onChange={e=>setTo(e.target.value)}/></div>
          </div>
          <div style={{display:"flex",gap:8,marginBottom:12}}>
            {[["same","Same daily"],["rotate","Rotating"]].map(([v,l])=>(
              <button key={v} onClick={()=>setPattern(v)} style={{flex:1,background:pattern===v?C.h6:C.g100,border:"none",borderRadius:12,padding:"10px",cursor:"pointer",color:pattern===v?C.white:C.gr700,fontWeight:700,fontSize:13}}>{l}</button>
            ))}
          </div>
          {pattern==="same"&&<><label style={S.label}>Shift</label><select style={S.select} value={selShift} onChange={e=>setSelShift(e.target.value)}><option value="">Select shift</option>{shifts.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></>}
          {pattern==="rotate"&&(
            <div style={{background:C.g50,borderRadius:14,padding:14,marginBottom:12}}>
              {["Mon","Tue","Wed","Thu","Fri","Sat"].map((day,i)=>(
                <div key={day} style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                  <span style={{color:C.gr500,fontSize:13,width:30}}>{day}</span>
                  <select style={{...S.select,marginBottom:0,flex:1,padding:"8px 10px",fontSize:13}} value={rotation[i]||""} onChange={e=>{const l=[...rotation];l[i]=e.target.value;setRotation(l);}}>
                    <option value="">Off</option>{shifts.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}
          <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",marginBottom:16}}>
            <input type="checkbox" checked={skipSun} onChange={e=>setSkipSun(e.target.checked)} style={{accentColor:C.g600,width:16,height:16}}/>
            <span style={{color:C.gr700,fontSize:14}}>Skip Sundays</span>
          </label>
          <button style={S.btn} onClick={applyBulk}>Apply schedule</button>
        </div>
      )}
    </div>
  );
}

function AdminOverride({user, notify, activeOrgId}) {
  const [tab,setTab]=useState("override");
  const [employees,setEmployees]=useState([]), [shifts,setShifts]=useState([]), [requests,setRequests]=useState([]);
  const [selEmp,setSelEmp]=useState(""), [selDate,setSelDate]=useState(()=>{const d=new Date();d.setDate(d.getDate()+1);return d.toISOString().split("T")[0];}), [selShift,setSelShift]=useState(""), [note,setNote]=useState("");
  const [loading,setLoading]=useState(true);

  const load=async()=>{
    try{const[e,s,r]=await Promise.all([GET("/api/employees",{org_id:activeOrgId}),GET("/api/shifts",{org_id:activeOrgId}),GET("/api/shift-requests",{org_id:activeOrgId})]);
    let emps=(e||[]).filter(x=>x.role!=="super_admin"&&(x.status||"active")==="active");
    if(user.role==="branch_admin")emps=emps.filter(x=>x.branch_id===user.branch_id);
    setEmployees(emps);setShifts(s||[]);setRequests((r||[]).filter(x=>x.status==="pending"));}
    catch(e){notify(e.message,"error");}finally{setLoading(false);}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const applyOverride=async()=>{
    if(!selEmp||!selShift||!selDate){notify("Fill all fields","error");return;}
    try{await POST("/api/schedules/override",{employee_id:selEmp,shift_id:selShift,date:selDate,note,org_id:activeOrgId});notify("Override applied ✓");setNote("");}
    catch(e){notify(e.message,"error");}
  };

  const decide=async(req,status)=>{
    try{await PATCH(`/api/shift-requests/${req.id}`,{status});notify(`Request ${status} ✓`);load();}
    catch(e){notify(e.message,"error");}
  };

  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:4}}>Shift Override</h2>
      <TabBar tabs={[["override","⚡ Override"],["requests",`🔄 Requests${requests.length>0?` (${requests.length})`:""}`]]} active={tab} onChange={setTab}/>
      {tab==="override"&&(
        <div className="narrowcard" style={{background:C.card,borderRadius:16,padding:16,border:"1px solid #e2e8f0"}}>
          <label style={S.label}>Employee</label>
          <select style={S.select} value={selEmp} onChange={e=>setSelEmp(e.target.value)}>
            <option value="">Select employee</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <label style={S.label}>Date</label>
          <input style={S.input} type="date" value={selDate} onChange={e=>setSelDate(e.target.value)}/>
          <label style={S.label}>New shift</label>
          <select style={S.select} value={selShift} onChange={e=>setSelShift(e.target.value)}>
            <option value="">Select shift</option>{shifts.map(s=><option key={s.id} value={s.id}>{s.name} · {s.start_time?.slice(0,5)}–{s.end_time?.slice(0,5)}</option>)}
          </select>
          <label style={S.label}>Note</label>
          <input style={S.input} placeholder="Reason for override" value={note} onChange={e=>setNote(e.target.value)}/>
          <button style={S.btn} onClick={applyOverride}>Apply override</button>
        </div>
      )}
      {tab==="requests"&&(
        <div>
          {requests.length===0&&<Empty icon="✅" msg="No pending requests"/>}
          <div className="cardgrid">{requests.map(req=>(
            <div key={req.id} style={{background:C.card,borderRadius:20,padding:18,marginBottom:14,boxShadow:`0 2px 10px rgba(15,23,42,.10)`,borderLeft:`4px solid ${C.amber}`}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <div><p style={{color:C.gr900,fontWeight:700}}>{req.employee_name}</p><p style={{color:C.gr500,fontSize:12}}>{req.designation}</p></div>
                <span style={{background:"rgba(245,158,11,.10)",color:C.amber,fontSize:12,padding:"3px 10px",borderRadius:20,fontWeight:700}}>Pending</span>
              </div>
              <p style={{color:C.g800,fontWeight:700,marginBottom:6}}>📅 {fmtDF(req.date)}</p>
              <p style={{color:C.gr500,fontSize:13,marginBottom:4}}>Requested: {req.requested_shift_name} · {req.start_time?.slice(0,5)}–{req.end_time?.slice(0,5)}</p>
              {req.note&&<p style={{color:C.gr500,fontSize:13,marginBottom:12}}>💬 "{req.note}"</p>}
              <div style={{display:"flex",gap:10}}>
                <button style={{...S.btn,background:C.h6,flex:1,padding:"12px"}} onClick={()=>decide(req,"approved")}>✓ Approve</button>
                <button style={{...S.btn,background:C.red,flex:1,padding:"12px"}} onClick={()=>decide(req,"rejected")}>✕ Deny</button>
              </div>
            </div>
          ))}</div>
        </div>
      )}
    </div>
  );
}

function AdminApprovals({user, notify, activeOrgId}) {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const hier={branch_admin:"Approves employee late/leave requests",org_admin:"Approves branch admin requests + escalations",super_admin:"Override anything across all organizations"};

  const load=async()=>{
    try{setApprovals(await GET("/api/approvals",{org_id:activeOrgId})||[]);}
    catch(e){notify(e.message,"error");}finally{setLoading(false);}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const decide=async(a,status)=>{
    try{await PATCH(`/api/approvals/${a.id}`,{status});notify(`Request ${status} ✓`);load();}
    catch(e){notify(e.message,"error");}
  };

  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:4}}>Approvals</h2>
      <div style={{background:C.g50,borderRadius:14,padding:14,marginBottom:16,borderLeft:`3px solid ${C.g500}`}}>
        <p style={{color:C.g700,fontSize:13,fontWeight:700}}>Your approval authority</p>
        <p style={{color:C.gr500,fontSize:12,marginTop:3}}>{hier[user.role]}</p>
      </div>
      {approvals.length===0&&<Empty icon="✅" msg="No pending approvals"/>}
      {approvals.map(a=>(
        <div key={a.id} style={{background:C.card,borderRadius:20,padding:18,marginBottom:14,boxShadow:`0 2px 10px rgba(15,23,42,.10)`,borderLeft:`4px solid ${C.amber}`}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <div><p style={{color:C.gr900,fontWeight:700,fontSize:15}}>{a.employee_name}</p><p style={{color:C.gr500,fontSize:12}}>{a.designation}</p></div>
            <span style={{background:"rgba(245,158,11,.10)",color:C.amber,fontSize:12,padding:"4px 10px",borderRadius:20,fontWeight:700}}>⏱ {a.late_mins}m late</span>
          </div>
          {a.shift_name&&<p style={{color:C.gr500,fontSize:13,marginBottom:4}}>Shift: {a.shift_name}</p>}
          <p style={{color:C.gr500,fontSize:13,marginBottom:14}}>📅 {fmtD(a.date||"")} at {a.time||""}</p>
          <div style={{display:"flex",gap:10}}>
            <button style={{...S.btn,background:C.h6,flex:1,padding:"12px"}} onClick={()=>decide(a,"approved")}>✓ Approve</button>
            <button style={{...S.btn,background:C.red,flex:1,padding:"12px"}} onClick={()=>decide(a,"rejected")}>✕ Reject</button>
          </div>
        </div>
      ))}
    </div>
  );
}

const getTerm=()=>{ try{ return JSON.parse(localStorage.getItem("saa_terminal")||"null"); }catch(e){ return null; } };
function SelfieMark({term, branchId, isOpen, notify, onClose, onDone}) {
  const vref=useRef(null), sref=useRef(null);
  const [shot,setShot]=useState(null), [busy,setBusy]=useState(false), [err,setErr]=useState("");
  useEffect(()=>{
    let alive=true;
    navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:640,height:480},audio:false})
      .then(st=>{ if(!alive){st.getTracks().forEach(t=>t.stop());return;} sref.current=st; if(vref.current){vref.current.srcObject=st; vref.current.play().catch(()=>{});} })
      .catch(()=>setErr("Camera not available. Allow camera access in the browser."));
    return ()=>{ alive=false; if(sref.current) sref.current.getTracks().forEach(t=>t.stop()); };
  },[]);
  const snap=()=>{
    const v=vref.current; if(!v||!v.videoWidth) return;
    const w=320, h=Math.round(320*v.videoHeight/v.videoWidth), cv=document.createElement("canvas"); cv.width=w; cv.height=h;
    cv.getContext("2d").drawImage(v,0,0,w,h); setShot(cv.toDataURL("image/jpeg",0.7));
  };
  const go=async()=>{
    setBusy(true);
    try{
      await POST("/api/attendance/terminal-photo",{terminal_token:term.token,photo:shot,kind:isOpen?"out":"in"});
      const res=await POST("/api/attendance/"+(isOpen?"checkout":"checkin"),{branch_id:branchId,terminal_token:term.token,geo_verified:true});
      if(res.blocked){ notify(res.error,"error"); onDone(); return; }
      notify(isOpen?"✅ Checked out":(res.isLate?`Checked in ${res.lateMins}m late ⚠`:"✅ Checked in"));
      onDone();
    }catch(e){ notify(e.message,"error"); setBusy(false); }
  };
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(2,6,23,.75)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#fff",borderRadius:18,padding:18,width:"100%",maxWidth:460}}>
        <p style={{fontWeight:700,fontSize:17,color:"#0f172a",marginBottom:2}}>{isOpen?"Check out":"Check in"} with selfie</p>
        <p style={{fontSize:13,color:"#475569",marginBottom:10}}>Look at the camera. Your photo is kept for 7 days for verification, then deleted.</p>
        {err?<p style={{color:"#be123c",fontWeight:700,fontSize:14}}>{err}</p>:
          shot?<img src={shot} alt="" style={{width:"100%",borderRadius:12,display:"block"}}/>:
          <video ref={vref} playsInline muted style={{width:"100%",borderRadius:12,background:"#0f172a",display:"block",transform:"scaleX(-1)"}}/>}
        <div style={{display:"flex",gap:8,marginTop:12}}>
          {!shot&&!err&&<button style={{...S.btn,marginTop:0}} onClick={snap}>📷 Take photo</button>}
          {shot&&<button style={{...S.btn,marginTop:0}} disabled={busy} onClick={go}>{busy?"Saving…":(isOpen?"Confirm check out":"Confirm check in")}</button>}
          {shot&&!busy&&<button style={{...S.outline,minHeight:44}} onClick={()=>setShot(null)}>Retake</button>}
          <button style={{...S.outline,minHeight:44}} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
function BranchQRCard({br, notify}) {
  const [term,setTerm]=useState(getTerm());
  const regTerm=async()=>{ try{ const r=await POST("/api/terminals",{branch_id:br.id}); const t={token:r.token,branch_id:r.branch_id,branch_name:r.branch_name}; localStorage.setItem("saa_terminal",JSON.stringify(t)); setTerm(t); notify("This computer is now the store computer ✓"); }catch(e){ notify(e.message,"error"); } };
  const unTerm=()=>{ localStorage.removeItem("saa_terminal"); setTerm(null); notify("Store computer removed from this browser"); };
  const isThis=term&&String(term.branch_id)===String(br.id);

  const ref=useRef(null);
  const png=()=>{
    const canvas=ref.current?.querySelector("canvas");
    if(!canvas){notify("QR not ready","error");return;}
    const a=document.createElement("a"); a.href=canvas.toDataURL("image/png"); a.download=`${br.name||"branch"}-qr.png`; a.click(); notify("QR downloaded ✓");
  };
  const pdf=()=>{
    const canvas=ref.current?.querySelector("canvas");
    if(!canvas){notify("QR not ready","error");return;}
    const img=canvas.toDataURL("image/png"), nm=br.name||"Branch";
    const html="<html><head><title>"+nm+" QR</title><style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;margin:0;padding:20px}h2{color:#0f172a}img{width:250px;height:250px}p{color:#475569;font-size:13px}</style></head><body><h2>"+nm+"</h2><p>SmartAi Attendance — Scan to mark attendance</p><img src='"+img+"'/><p style='color:#64748b;font-size:11px'>by 3SL Media Labs</p></body></html>";
    const w=window.open("","_blank"); if(w){w.document.write(html);w.document.close();setTimeout(()=>{w.print();},500);}
  };
  return(
    <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:16,padding:14,textAlign:"center",boxShadow:"0 1px 2px rgba(15,23,42,.05)"}}>
      <p style={{color:"#0f172a",fontWeight:700,fontSize:15}}>{br.name}</p>
      <p style={{color:"#475569",fontSize:12,margin:"2px 0 8px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{br.address||"—"}</p>
      <div ref={ref} style={{display:"flex",justifyContent:"center"}}>
        <QRCanvas data={JSON.stringify({branchId:br.id,token:"SMARTAI_V4",app:"3SL"})} size={150}/>
      </div>
      <p style={{color:"#475569",fontSize:12,margin:"8px 0"}}>{br.radius}m geo-fence</p>
      <div style={{display:"flex",gap:6}}>
        <button style={{flex:1,height:34,borderRadius:9,border:"none",background:"#4338ca",color:"#fff",fontWeight:700,fontSize:12.5,cursor:"pointer"}} onClick={png}>PNG</button>
        <button style={{flex:1,height:34,borderRadius:9,border:"1px solid #cbd5e1",background:"#fff",color:"#0f172a",fontWeight:700,fontSize:12.5,cursor:"pointer"}} onClick={pdf}>Print</button>
      </div>
      <button style={{width:"100%",marginTop:6,height:34,borderRadius:9,border:`1px solid ${isThis?"#4338ca":"#cbd5e1"}`,background:isThis?"#eef2ff":"#fff",color:isThis?"#4338ca":"#0f172a",fontWeight:700,fontSize:12.5,cursor:"pointer"}} onClick={isThis?unTerm:regTerm}>{isThis?"✓ This computer is the store computer (remove)":"💻 Use this computer for selfie attendance"}</button>
    </div>
  );
}
function AdminQR({notify, activeOrgId}) {
  const [branches,setBranches]=useState([]);
  useEffect(()=>{
    if(!activeOrgId)return;
    GET("/api/branches",{org_id:activeOrgId}).then(b=>setBranches(b||[])).catch(e=>notify(e.message,"error"));
  },[activeOrgId]);
  return(
    <div style={{padding:"14px 16px"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:12}}>
        {branches.map(b=><BranchQRCard key={b.id} br={b} notify={notify}/>)}
      </div>
      {branches.length===0&&<p style={{color:"#475569",textAlign:"center",padding:40}}>No branches yet</p>}
    </div>
  );
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const dk10 = d => String(d||"").slice(0,10);
const hm = t => t ? String(t).slice(0,5) : "—";
const dur = m => (m==null||isNaN(m)) ? "—" : `${Math.floor(m/60)}h ${pad(m%60)}m`;
const recMins = r => r.worked_mins!=null ? Number(r.worked_mins) : (r.check_in_time&&r.check_out_time ? Math.max(0,toM(r.check_out_time)-toM(r.check_in_time)) : null);
const DOW = ["S","M","T","W","T","F","S"];

// one coloured tile per day of the month for one employee
function DayStrip({y, m, byDate, leaveByDate, sundayOff}) {
  const dim = new Date(Date.UTC(y,m,0)).getUTCDate();
  const t = today();
  return(
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(34px,1fr))",gap:5}}>
      {Array.from({length:dim},(_,i)=>{
        const d=i+1, ds=`${y}-${pad(m)}-${pad(d)}`, dow=new Date(Date.UTC(y,m-1,d)).getUTCDay();
        const recs=byDate[ds]||[], lv=leaveByDate[ds];
        let tone="absent", lab="A";
        if(recs.some(r=>r.check_in_time)){ tone=recs.some(r=>r.is_late)?"late":"present"; lab=tone==="late"?"L":"P"; }
        else if(lv && dow===0){ if(sundayOff){ tone="off"; lab="—"; } else if(ds>=t){ tone="future"; lab="·"; } else { tone="absent"; lab="A"; } }
        else if(lv){ tone=(lv.type==="unauthorized"||lv.type==="noshow")?"absent":"leave"; lab=lv.type==="half_day"?"H":lv.type==="casual"?"CL":lv.type==="sick"?"SL":lv.type==="unauthorized"?"UL":lv.type==="leave"?"L":"NS"; }
        else if(ds>=t){ tone="future"; lab="·"; }
        else if(dow===0 && sundayOff){ tone="off"; lab="—"; }
        const P={present:["#15803d","rgba(34,197,94,.26)"],late:["#b45309","rgba(245,158,11,.30)"],absent:["#be123c","rgba(244,63,94,.28)"],leave:["#6d28d9","rgba(139,92,246,.30)"],future:["#94a3b8","#f1f5f9"],off:["#64748b","#f1f5f9"]}[tone];
        const tip=`${ds}${recs[0]?` · in ${hm(recs[0].check_in_time)} out ${hm(recs[recs.length-1].check_out_time)}`:""}`;
        return(
          <div key={ds} title={tip} style={{background:`linear-gradient(160deg,${P[1]},#f1f5f9)`,border:`1px solid ${P[0]}${tone==="future"||tone==="off"?"22":"66"}`,borderRadius:10,padding:"3px 0 4px",textAlign:"center",boxShadow:tone==="present"||tone==="late"?`0 0 12px ${P[0]}22`:"none"}}>
            <div style={{color:"#475569",fontSize:12,fontWeight:700,lineHeight:1.1}}>{d}<span style={{opacity:.6}}> {DOW[dow]}</span></div>
            <div style={{color:P[0],fontSize:12,fontWeight:700,lineHeight:1.2}}>{lab}</div>
          </div>
        );
      })}
    </div>
  );
}

function AdminReports({user, notify, activeOrgId}) {
  const isBA = user.role==="branch_admin";
  const n = new Date();
  const [ym, setYm] = useState({y:n.getFullYear(), m:n.getMonth()+1});
  const [tab, setTab] = useState("log");
  const [branches, setBranches] = useState([]);
  const [branch, setBranch] = useState("all");
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [att, setAtt] = useState([]);
  const [lvs, setLvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);
  const {y, m} = ym;
  const from = `${y}-${pad(m)}-01`;
  const to = `${y}-${pad(m)}-${pad(new Date(Date.UTC(y,m,0)).getUTCDate())}`;

  useEffect(()=>{
    if(isBA||!activeOrgId) return;
    GET("/api/branches",{org_id:activeOrgId}).then(b=>setBranches(b||[])).catch(()=>{});
  },[activeOrgId]);

  const load = async () => {
    setLoading(true); setOpen(null);
    try {
      const [rep, a, l] = await Promise.all([
        GET("/api/salary-report",{year:y,month:m,org_id:activeOrgId}),
        GET("/api/attendance",{from,to,org_id:activeOrgId}),
        GET("/api/leaves",{from,to,org_id:activeOrgId}),
      ]);
      setData(rep); setAtt(a||[]); setLvs(l||[]);
    } catch(e){ notify(e.message,"error"); }
    finally{ setLoading(false); }
  };
  useEffect(()=>{ if(activeOrgId) load(); },[activeOrgId,y,m]);

  const shift = d => setYm(({y,m})=>{ let nm=m+d, ny=y; if(nm<1){nm=12;ny--;} if(nm>12){nm=1;ny++;} return {y:ny,m:nm}; });
  const isNow = y===n.getFullYear() && m===n.getMonth()+1;

  const attBy = {}; att.forEach(r=>{ const e=(attBy[r.employee_id]=attBy[r.employee_id]||{}); (e[dk10(r.date)]=e[dk10(r.date)]||[]).push(r); });
  Object.values(attBy).forEach(e=>Object.values(e).forEach(a=>a.sort((p,q)=>(p.slot||1)-(q.slot||1))));
  const lvBy = {}; lvs.forEach(l=>{ (lvBy[l.employee_id]=lvBy[l.employee_id]||{})[dk10(l.date)]=l; });

  let list = (data?.report||[]);
  if(!isBA && branch!=="all") list = list.filter(e=>e.branch_id===branch);
  if(q.trim()) list = list.filter(e=>(e.name||"").toLowerCase().includes(q.trim().toLowerCase()));

  const sum = k => list.reduce((a,e)=>a+Number(e[k]||0),0);
  const totalHours = list.reduce((a,e)=>a+Object.values(attBy[e.id]||{}).flat().reduce((s,r)=>s+(recMins(r)||0),0),0);

  const exportCsv = () => {
    const esc = v => `"${String(v??"").replace(/"/g,'""')}"`;
    const out = [["Employee","Branch","Date","Slot","Check in","Check out","Worked (min)","Late (min)","Early (min)","Auto check-out","Geo verified"]];
    list.forEach(e=>{
      Object.entries(attBy[e.id]||{}).sort().forEach(([ds,rs])=>rs.forEach(r=>out.push([e.name,e.branch_name,ds,r.slot||1,hm(r.check_in_time),hm(r.check_out_time),recMins(r)??"",r.is_late?r.late_mins:0,r.is_early_checkout?r.early_mins:0,r.is_auto_checkout?"Yes":"No",r.geo_verified?"Yes":"No"])));
    });
    const blob = new Blob(["\ufeff"+out.map(r=>r.map(esc).join(",")).join("\n")],{type:"text/csv"});
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`attendance-${y}-${pad(m)}.csv`; a.click();
  };

  const field = {background:"#f8fafc",border:"1.5px solid #e2e8f0",borderRadius:14,color:"#0f172a",padding:"11px 14px",fontSize:13.5,outline:"none"};
  const Row = ({l,v,c,b}) => <div style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderTop:"1px solid #f1f5f9",fontSize:13}}><span style={{color:"#475569"}}>{l}</span><span style={{color:c||"#0f172a",fontWeight:b?900:700}}>{v}</span></div>;

  return(
    <div style={{padding:20}}>
      <PageTitle icon="chart-column" title="Reports" sub={isBA?"Your branch staff · attendance & check-in/out":"Salary & attendance by month"}
        right={<button onClick={exportCsv} disabled={!list.length} style={{display:"flex",alignItems:"center",gap:6,background:"#f1f5f9",border:"1px solid #e2e8f0",borderRadius:12,color:"#334155",padding:"9px 12px",fontSize:12.5,fontWeight:700,cursor:"pointer"}}><Ic n="download" size={15}/>CSV</button>}/>

      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:C.card,borderRadius:18,padding:"8px 10px",marginBottom:12}}>
        <button aria-label="Previous month" onClick={()=>shift(-1)} style={{width:40,height:40,borderRadius:12,border:"none",background:"#f1f5f9",color:"#334155",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="chevron-left"/></button>
        <div style={{textAlign:"center"}}><p style={{color:"#0f172a",fontWeight:700,fontSize:16,fontFamily:"'Inter','Segoe UI',system-ui,sans-serif"}}>{MONTHS[m-1]} {y}</p>{isNow&&<p style={{color:"#4338ca",fontSize:12,fontWeight:700}}>Current month</p>}</div>
        <button aria-label="Next month" onClick={()=>shift(1)} style={{width:40,height:40,borderRadius:12,border:"none",background:"#f1f5f9",color:"#334155",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="chevron-right"/></button>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:"2 1 160px"}}>
          <span style={{position:"absolute",left:12,top:12,color:"#64748b",display:"flex"}}><Ic n="search" size={16}/></span>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search staff" style={{...field,width:"100%",paddingLeft:36}}/>
        </div>
        {!isBA&&<select value={branch} onChange={e=>setBranch(e.target.value)} style={{...field,flex:"1 1 130px"}}>
          <option value="all">All branches</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
        </select>}
      </div>

      <TabBar tabs={[["log","Check-in / out log"],...(isBA?[]:[["salary","Salary"]])]} active={isBA?"log":tab} onChange={setTab}/>

      {loading ? <Spinner/> : (
        <>
          {data?.inProgress&&(
            <div style={{display:"flex",gap:10,alignItems:"center",background:"rgba(99,102,241,.14)",border:"1px solid rgba(99,102,241,.4)",borderRadius:16,padding:"10px 14px",marginBottom:12}}>
              <span style={{color:"#0369a1",display:"flex"}}><Ic n="clock"/></span>
              <p style={{color:"#0369a1",fontSize:12.5,fontWeight:600}}>Month in progress — absences count only days that have passed. Figures update live.</p>
            </div>
          )}
          <div className="statgrid" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            <Tile label="Staff" value={list.length} tone="emerald" icon="users"/>
            <Tile label="Total hours" value={`${Math.floor(totalHours/60)}h`} sub={`${list.length?Math.round(totalHours/60/list.length):0}h avg / staff`} tone="sky" icon="timer"/>
            <Tile label="Absent days" value={sum("absentDays")} tone="rose" icon="circle-x"/>
            {(isBA||tab==="log") ? <Tile label="Late arrivals" value={sum("lateDays")} tone="amber" icon="alarm-clock"/>
              : !isBA ? <Tile label="Net payable" value={fmt(sum("netEarned"))} tone="violet" icon="wallet"/> : null}
          </div>

          {list.length===0&&<Empty icon="📋" msg="No staff found"/>}

          <div className="repgrid">
          {list.map(e=>{
            const isOpen = open===e.id;
            const byDate = attBy[e.id]||{};
            const recs = Object.entries(byDate).sort((a,b)=>b[0].localeCompare(a[0]));
            const myMins = Object.values(byDate).flat().reduce((s,r)=>s+(recMins(r)||0),0);
            const showSalary = !isBA && tab==="salary";
            return(
              <div key={e.id} style={{background:C.card,borderRadius:16,overflow:"hidden",gridColumn:isOpen?"1 / -1":"auto",alignSelf:"start"}}>
                <button onClick={()=>setOpen(isOpen?null:e.id)} style={{width:"100%",background:"transparent",border:"none",cursor:"pointer",padding:14,display:"flex",alignItems:"center",gap:12,textAlign:"left",color:"inherit"}}>
                  <Avatar name={e.name}/>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{color:"#0f172a",fontWeight:700,fontSize:15,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{e.name}</p>
                    <p style={{color:"#475569",fontSize:12.5}}>{e.designation||"Staff"} · {e.branch_name||"—"}</p>
                    <div style={{display:"flex",gap:5,marginTop:6,flexWrap:"wrap"}}>
                      {[["P",e.presentDays,"#15803d"],["A",e.absentDays,"#be123c"],["L",e.lateDays,"#b45309"],["H",e.halfDays,"#6d28d9"]].map(([l,v,c])=>(
                        <span key={l} style={{background:`${c}22`,border:`1px solid ${c}44`,color:c,fontSize:12,fontWeight:700,padding:"2px 8px",borderRadius:20}}>{l} {v||0}</span>))}
                      <span style={{background:"rgba(99,102,241,.18)",border:"1px solid rgba(99,102,241,.4)",color:"#0369a1",fontSize:12,fontWeight:700,padding:"2px 8px",borderRadius:20}}>{dur(myMins)}</span>
                    </div>
                  </div>
                  {showSalary
                    ? <div style={{textAlign:"right"}}><p style={{color:"#4338ca",fontWeight:700,fontSize:17}}>{fmt(e.netEarned||0)}</p><p style={{color:"#475569",fontSize:12}}>net pay</p></div>
                    : <span style={{color:"#475569",display:"flex",transform:isOpen?"rotate(180deg)":"none",transition:"transform .25s"}}><Ic n="chevron-down"/></span>}
                </button>

                {(isOpen||showSalary&&isOpen)&&(
                  <div style={{padding:"0 14px 14px",animation:"fadeUp .35s ease"}}>
                    <p style={{color:"#475569",fontSize:12,fontWeight:700,letterSpacing:.5,textTransform:"uppercase",margin:"4px 0 8px"}}>Day by day</p>
                    <DayStrip y={y} m={m} byDate={byDate} leaveByDate={lvBy[e.id]||{}} sundayOff={!!e.sunday_off}/>

                    {showSalary&&(
                      <div style={{marginTop:14,background:"#fff",border:"1px solid #e2e8f0",borderRadius:14,padding:"4px 16px"}}>
                        <Row l="Monthly salary" v={fmt(e.salary||0)}/>
                        <Row l="Daily rate (÷30)" v={fmt(e.dailyRate||0)}/>
                        <Row l="Present / Absent / Half" v={`${e.presentDays} / ${e.absentDays} / ${e.halfDays}`}/>
                        <Row l="Paid days" v={`${Number(e.paidDays||0).toFixed(1).replace(/\.0$/,"")} / 30`}/>
                        <Row l="Gross earned" v={fmt(e.earnedGross||0)} c="#4338ca"/>
                        <Row l={`Late deductions (${e.lateDays})`} v={`-${fmt(e.lateDeductions||0)}`} c="#be123c"/>
                        <Row l={`No-show penalties (${e.noShows||0})`} v={`-${fmt(e.noShowDeductions||0)}`} c="#be123c"/>
                        <Row l="Salary advance" v={`-${fmt(e.advDeduction||0)}`} c="#be123c"/>
                        <Row l="Adjustments" v={`${e.adjBonus?`+${fmt(e.adjBonus)} `:""}${e.adjDeduction?`-${fmt(e.adjDeduction)}`:""}`||"—"}/>
                        <Row l="Net pay" v={fmt(e.netEarned||0)} c="#3730a3" b/>
                      </div>
                    )}

                    <p style={{color:"#475569",fontSize:12,fontWeight:700,letterSpacing:.5,textTransform:"uppercase",margin:"16px 0 6px"}}>Check-in / check-out</p>
                    {recs.length===0&&<p style={{color:"#64748b",fontSize:13,padding:"8px 0"}}>No attendance recorded this month.</p>}
                    {recs.map(([ds,rs])=>rs.map((r,i)=>{
                      const w=recMins(r);
                      return(
                        <div key={ds+i} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderTop:"1px solid #f1f5f9"}}>
                          <div style={{width:46,textAlign:"center"}}><p style={{color:"#0f172a",fontWeight:700,fontSize:15,lineHeight:1}}>{ds.slice(8)}</p><p style={{color:"#64748b",fontSize:12,fontWeight:700}}>{DOW[new Date(ds+"T12:00:00").getDay()]}{rs.length>1?` · S${r.slot||i+1}`:""}</p></div>
                          <div style={{flex:1,minWidth:0}}>
                            <p style={{color:"#0f172a",fontSize:13.5,fontWeight:700}}>{hm(r.check_in_time)} <span style={{color:"#64748b"}}>→</span> {r.check_out_time?hm(r.check_out_time):<span style={{color:"#b45309"}}>no check-out</span>}</p>
                            <div style={{display:"flex",gap:5,marginTop:3,flexWrap:"wrap"}}>
                              {r.is_late&&<span style={{background:"rgba(245,158,11,.2)",color:"#b45309",fontSize:12,fontWeight:700,padding:"1px 7px",borderRadius:20}}>Late {r.late_mins}m</span>}
                              {r.is_early_checkout&&<span style={{background:"rgba(244,63,94,.2)",color:"#be123c",fontSize:12,fontWeight:700,padding:"1px 7px",borderRadius:20}}>Early {r.early_mins}m</span>}
                              {r.is_auto_checkout&&<span style={{background:"rgba(139,92,246,.22)",color:"#6d28d9",fontSize:12,fontWeight:700,padding:"1px 7px",borderRadius:20}}>Auto out</span>}
                              {r.admin_edited&&<span style={{background:"#e2e8f0",color:"#334155",fontSize:12,fontWeight:700,padding:"1px 7px",borderRadius:20}}>Edited</span>}
                              {r.geo_verified===false&&<span style={{background:"#f1f5f9",color:"#475569",fontSize:12,fontWeight:700,padding:"1px 7px",borderRadius:20}}>No GPS</span>}
                            </div>
                          </div>
                          <span style={{color:r.check_out_time?"#0369a1":"#64748b",fontWeight:700,fontSize:13}}>{dur(w)}</span>
                        </div>
                      );
                    }))}
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </>
      )}
    </div>
  );
}


function AdminEditAtt({user, notify, activeOrgId}) {
  const [employees,setEmployees]=useState([]), [loading,setLoading]=useState(true);
  const [selEmp,setSelEmp]=useState(""), [selDate,setSelDate]=useState(today()), [cin,setCin]=useState(""), [cout,setCout]=useState(""), [notes,setNotes]=useState("");
  useEffect(()=>{
    if(!activeOrgId)return;
    GET("/api/employees",{org_id:activeOrgId}).then(e=>setEmployees(e||[])).finally(()=>setLoading(false));
  },[activeOrgId]);
  const go=async()=>{
    if(!selEmp||!cin){notify("Employee and check-in required","error");return;}
    try{await POST("/api/attendance/admin-mark",{employee_id:selEmp,date:selDate,check_in_time:cin,check_out_time:cout||null,notes,org_id:activeOrgId});notify("Attendance saved ✓");}
    catch(e){notify(e.message,"error");}
  };
  if(loading) return <Spinner/>;
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:4}}>Edit Attendance</h2>
      <p style={{color:C.gr500,fontSize:13,marginBottom:16}}>Mark or correct any employee attendance</p>
      <div style={{background:C.card,borderRadius:20,padding:20,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
        <label style={S.label}>Employee</label>
        <select style={S.select} value={selEmp} onChange={e=>setSelEmp(e.target.value)}>
          <option value="">Select employee</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <label style={S.label}>Date</label>
        <input style={S.input} type="date" value={selDate} max={today()} onChange={e=>setSelDate(e.target.value)}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={S.label}>Check-in *</label><input style={S.input} type="time" value={cin} onChange={e=>setCin(e.target.value)}/></div>
          <div><label style={S.label}>Check-out</label><input style={S.input} type="time" value={cout} onChange={e=>setCout(e.target.value)}/></div>
        </div>
        <label style={S.label}>Notes</label>
        <input style={S.input} placeholder="Reason for edit" value={notes} onChange={e=>setNotes(e.target.value)}/>
        <button style={S.btn} onClick={go}>Save record</button>
      </div>
    </div>
  );
}

function RolesManager({activeOrgId, notify, canDelete}) {
  const [roles,setRoles]=useState([]), [name,setName]=useState(""), [loadErr,setLoadErr]=useState("");
  const load=()=>GET("/api/staff-roles",{org_id:activeOrgId}).then(r=>{setRoles(r.roles||[]);setLoadErr("");}).catch(e=>setLoadErr(e.message||"Could not load"));
  useEffect(()=>{ if(activeOrgId) load(); },[activeOrgId]);
  const add=async()=>{ if(!name.trim()) return; try{ await POST("/api/staff-roles",{name:name.trim(),org_id:activeOrgId}); setName(""); load(); }catch(e){ notify(e.message,"error"); } };
  const del=async id=>{ if(!window.confirm("Remove this role from the list? Staff keep their current designation.")) return; try{ await DEL("/api/staff-roles/"+id); load(); }catch(e){ notify(e.message,"error"); } };
  const [ed,setEd]=useState(null);
  const ren=async()=>{ if(!ed||!ed.name.trim()) return; try{ await PATCH("/api/staff-roles/"+ed.id,{name:ed.name.trim()}); setEd(null); load(); notify("Role renamed ✓"); }catch(e){ notify(e.message,"error"); } };
  return(
    <div style={{background:C.card,borderRadius:16,padding:16,marginBottom:16,border:"1px solid #e2e8f0"}}>
      <p style={{color:C.g800,fontWeight:700,fontSize:15,marginBottom:4}}>Staff roles</p>{loadErr&&<p style={{color:"#be123c",fontSize:13,fontWeight:700,marginBottom:8}}>Could not load: {loadErr}</p>}
      <p style={{color:"#475569",fontSize:13,marginBottom:10}}>Create job roles (Chef, Cashier, Delivery…) and pick them when adding staff.</p>
      <div style={{display:"flex",gap:8,marginBottom:10,maxWidth:480}}>
        <input style={{...S.input,marginBottom:0,flex:1}} placeholder="New role name" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()}/>
        <button style={{...S.btn,width:"auto",marginTop:0,padding:"0 16px"}} onClick={add}>Add</button>
      </div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
        {roles.length===0&&<span style={{color:"#475569",fontSize:13}}>No roles yet.</span>}
        {roles.map(r=><span key={r.id} style={{display:"inline-flex",alignItems:"center",gap:6,background:"#f1f5f9",border:"1px solid #e2e8f0",borderRadius:20,padding:"4px 6px 4px 12px",fontSize:13,fontWeight:600,color:"#0f172a"}}>{ed&&ed.id===r.id?<><input autoFocus value={ed.name} onChange={e=>setEd({...ed,name:e.target.value})} onKeyDown={e=>e.key==="Enter"&&ren()} style={{border:"1px solid #cbd5e1",borderRadius:8,padding:"2px 6px",fontSize:13,width:130}}/><button onClick={ren} style={{border:"none",background:"#4338ca",color:"#fff",borderRadius:8,padding:"2px 8px",cursor:"pointer",fontSize:12}}>Save</button></>:<>{r.name}<button onClick={()=>setEd({id:r.id,name:r.name})} aria-label="Rename role" style={{border:"none",background:"#e2e8f0",borderRadius:"50%",width:22,height:22,cursor:"pointer",fontSize:11}}>✏️</button></>}{canDelete&&<button onClick={()=>del(r.id)} aria-label="Remove role" style={{border:"none",background:"#e2e8f0",borderRadius:"50%",width:20,height:20,cursor:"pointer",fontSize:12,lineHeight:1}}>×</button>}</span>)}
      </div>
    </div>
  );
}

function AdminSettings({user, notify, activeOrgId}) {
  const [settings,setSettings]=useState(null), [branches,setBranches]=useState([]), [loading,setLoading]=useState(true);
  const [brName,setBrName]=useState(""), [brAddr,setBrAddr]=useState(""), [brLat,setBrLat]=useState(""), [brLng,setBrLng]=useState(""), [brR,setBrR]=useState("200");

  useEffect(()=>{
    if(!activeOrgId)return;
    Promise.all([GET("/api/orgs/"+activeOrgId+"/settings"),GET("/api/branches",{org_id:activeOrgId})])
      .then(([s,b])=>{setSettings(s);setBranches(b||[]);}).catch(e=>notify(e.message,"error")).finally(()=>setLoading(false));
  },[activeOrgId]);

  const [mTab,setMTab]=useState("br"), [brEdit,setBrEdit]=useState(null);
  const reloadBranches=()=>GET("/api/branches",{org_id:activeOrgId}).then(b=>setBranches(b||[]));
  const saveBranch=async()=>{
    try{ await PATCH("/api/branches/"+brEdit.id,{name:brEdit.name,address:brEdit.address,lat:parseFloat(brEdit.lat),lng:parseFloat(brEdit.lng),radius:parseInt(brEdit.radius)||200}); notify("Branch updated ✓"); setBrEdit(null); reloadBranches(); }
    catch(e){ notify(e.message,"error"); }
  };
  const delBranch=async b=>{
    if(!window.confirm(`Delete branch "${b.name}"? Staff keep their records but the branch disappears from lists.`)) return;
    try{ await PATCH("/api/branches/"+b.id,{is_active:false}); notify("Branch deleted"); reloadBranches(); }catch(e){ notify(e.message,"error"); }
  };
  const saveSettings=async()=>{
    try{await PATCH("/api/orgs/"+activeOrgId+"/settings",settings);notify("Settings saved ✓");}
    catch(e){notify(e.message,"error");}
  };

  const addBranch=async()=>{
    if(!brName||!brLat||!brLng){notify("Name and coordinates required","error");return;}
    try{
      await POST("/api/branches",{org_id:activeOrgId,name:brName,address:brAddr,lat:parseFloat(brLat),lng:parseFloat(brLng),radius:parseInt(brR)||200});
      notify("Branch added ✓");setBrName("");setBrAddr("");setBrLat("");setBrLng("");setBrR("200");
      GET("/api/branches",{org_id:activeOrgId}).then(b=>setBranches(b||[]));
    }catch(e){notify(e.message,"error");}
  };

  if(loading||!settings) return <Spinner/>;
  const fields=[["grace_period_mins","Grace period (mins)"],["late_deduction_per_occ","Late deduction (₹)"],["max_allowed_lates_per_month","Max lates/month"],["missed_checkout_penalty","Missed check-out penalty (₹)"],["auto_checkout_lead_mins","Auto check-out after shift end (mins)"],["excess_late_penalty","Excess late penalty (₹)"],["unauth_leave_penalty","Unauth leave penalty (₹)"],["no_show_penalty","No-show penalty (₹)"],["casual_leave_per_month","Casual leave/month"],["working_days_per_month","Working days/month"],["geo_fence_radius_meters","Geo-fence radius (m)"]];
  <><label style={S.label}>Early checkout flat penalty (₹)</label><input style={S.input} type="number" value={settings.early_checkout_flat_penalty || 50}
    onChange={e => setSettings(s => ({ ...s, early_checkout_flat_penalty: e.target.value }))} /><p style={{ color: C.gr500, fontSize: 12, marginBottom: 10 }}>Fixed penalty per early checkout + proportional hourly deduction auto-calculated from salary</p></>
  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>Settings</h2>
      <div style={{background:C.card,borderRadius:16,padding:16,marginBottom:16,border:"1px solid #e2e8f0"}}>
        <div className="fieldgrid">{fields.map(([k,l])=>(
          <div key={k}>
            <label style={S.label}>{l}</label>
            <input style={S.input} type="number" value={settings[k]||""} onChange={e=>setSettings(p=>({...p,[k]:Number(e.target.value)}))}/>
          </div>
        ))}</div>
        {(user.role==="super_admin"||user.role==="org_admin")
          ?<button style={S.btn} onClick={saveSettings}>Save settings</button>
          :<div style={{background:"rgba(245,158,11,.10)",border:"1px solid #b45309",borderRadius:12,padding:12,marginTop:8}}><p style={{color:"#b45309",fontSize:13,fontWeight:700}}>👁 View only — contact Org Admin to change settings</p></div>
        }
      </div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"4px 0 14px",position:"sticky",top:0,zIndex:5,background:"#f4f6f8",padding:"6px 0"}}>
        {[["br","Branches"],["roles","Staff roles"],["cat","Job categories"],["brand","Brands"],["dev","Devices"]].map(([k,l])=>(
          <button key={k} onClick={()=>setMTab(k)} style={{minHeight:40,padding:"0 16px",borderRadius:20,cursor:"pointer",fontWeight:700,fontSize:14,border:`1.5px solid ${mTab===k?"#4338ca":"#cbd5e1"}`,background:mTab===k?"#4338ca":"#fff",color:mTab===k?"#fff":"#0f172a"}}>{l}</button>
        ))}
      </div>
      {mTab==="br"&&<>
      <div className="cardgrid" style={{marginBottom:16}}>{branches.map(b=>(
        <div key={b.id} style={{background:C.card,borderRadius:14,padding:12,border:"1px solid #e2e8f0"}}>
          {brEdit&&brEdit.id===b.id?(
            <div>
              <input style={S.input} value={brEdit.name||""} placeholder="Name" onChange={e=>setBrEdit(p=>({...p,name:e.target.value}))}/>
              <input style={S.input} value={brEdit.address||""} placeholder="Address" onChange={e=>setBrEdit(p=>({...p,address:e.target.value}))}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
                <input style={S.input} type="number" step="0.0001" value={brEdit.lat??""} placeholder="Lat" onChange={e=>setBrEdit(p=>({...p,lat:e.target.value}))}/>
                <input style={S.input} type="number" step="0.0001" value={brEdit.lng??""} placeholder="Lng" onChange={e=>setBrEdit(p=>({...p,lng:e.target.value}))}/>
                <input style={S.input} type="number" value={brEdit.radius??""} placeholder="Radius m" onChange={e=>setBrEdit(p=>({...p,radius:e.target.value}))}/>
              </div>
              <div style={{display:"flex",gap:8}}>
                <button style={{...S.btn,marginTop:0}} onClick={saveBranch}>Save</button>
                <button style={{...S.outline,minHeight:44}} onClick={()=>setBrEdit(null)}>Cancel</button>
              </div>
            </div>
          ):(<>
            <p style={{color:C.gr900,fontWeight:700}}>{b.name}</p>
            <p style={{color:C.g600,fontSize:12.5}}>{b.lat}, {b.lng} · {b.radius}m</p>
            <p style={{color:C.gr500,fontSize:12}}>{b.address}</p>
            <div style={{display:"flex",gap:6,marginTop:8}}>
              <button style={{...S.outline,minHeight:34,padding:"0 12px"}} onClick={()=>setBrEdit({...b})}>✏️ Edit</button>
              {(user.role==="super_admin"||user.role==="org_admin")&&<button style={{...S.outline,minHeight:34,padding:"0 12px",color:"#be123c",borderColor:"#fecdd3"}} onClick={()=>delBranch(b)}>🗑 Delete</button>}
            </div>
          </>)}
        </div>
      ))}</div>
      {(user.role==="super_admin"||user.role==="org_admin")&&(
        <div className="narrowcard" style={{background:C.card,borderRadius:16,padding:16,border:"1px solid #e2e8f0",marginBottom:16}}>
          <p style={{color:C.g800,fontWeight:700,marginBottom:12}}>Add branch</p>
          <input style={S.input} placeholder="Branch name *" value={brName} onChange={e=>setBrName(e.target.value)}/>
          <input style={S.input} placeholder="Address" value={brAddr} onChange={e=>setBrAddr(e.target.value)}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <input style={S.input} type="number" step="0.0001" placeholder="Latitude *" value={brLat} onChange={e=>setBrLat(e.target.value)}/>
            <input style={S.input} type="number" step="0.0001" placeholder="Longitude *" value={brLng} onChange={e=>setBrLng(e.target.value)}/>
          </div>
          <input style={S.input} type="number" placeholder="Radius (m)" value={brR} onChange={e=>setBrR(e.target.value)}/>
          <p style={{color:C.gr500,fontSize:12,marginBottom:10}}>💡 Get coordinates: Google Maps → right-click → "What's here?"</p>
          <button style={S.btn} onClick={addBranch}>Add branch</button>
        </div>
      )}
      </>}
      {mTab==="roles"&&<RolesManager activeOrgId={activeOrgId} notify={notify} canDelete={user.role==='super_admin'||user.role==='org_admin'}/>}
      {(user.role==="super_admin"||user.role==="org_admin")&&<>
        {mTab==="cat"&&<JobCategoriesManager notify={notify} activeOrgId={activeOrgId}/>}
        {mTab==="brand"&&<BrandManager notify={notify} activeOrgId={activeOrgId}/>}
        {mTab==="dev"&&<DeviceBlockManager notify={notify} activeOrgId={activeOrgId}/>}
      </>}
    </div>
  );
}

// ── SHARED ─────────────────────────────────────────────────────────────────
function TopBar({user, onLogout, orgId}) {
  return(
    <div style={{background:"#1e2982",backdropFilter:"blur(24px) saturate(170%)",WebkitBackdropFilter:"blur(24px) saturate(170%)",padding:"calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid rgba(255,255,255,.10)",position:"sticky",top:0,zIndex:10}}>
      {erpHome()?<ErpBack/>:<div style={{display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:36,height:36,borderRadius:12,overflow:"hidden",flexShrink:0}}><LogoMark size={36}/></div>
        <div>
          <h1 style={{fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",color:"#eef2ff",fontSize:15.5,fontWeight:700,letterSpacing:"-0.3px",lineHeight:1.1}}>SmartAi Attendance</h1>
          <p style={{color:"#cbd5e1",fontSize:11,fontWeight:600,letterSpacing:0.3}}>by 3SL Media Labs</p>
        </div>
      </div>}
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{textAlign:"right",lineHeight:1.2}}>
          <p style={{color:"#eef2ff",fontSize:12.5,fontWeight:700}}>{user.name?.split(" ")[0]}</p>
          <p style={{color:"#cbd5e1",fontSize:11,textTransform:"uppercase",letterSpacing:0.6}}>{ROLE_CFG[user.role]?.label}</p>
        </div>
        <NotificationBell user={user}/>
        <button onClick={onLogout} aria-label="Log out" style={{background:"rgba(255,255,255,.08)",border:"1px solid rgba(255,255,255,.12)",borderRadius:11,width:38,height:38,cursor:"pointer",color:"#d1d5db",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}><Ic n="log-out"/></button>
      </div>
    </div>
  );
}

function BottomNav({items, page, setPage}) {
  return(
    <div style={{position:"fixed",left:"50%",transform:"translateX(-50%)",bottom:12,width:"calc(100% - 24px)",maxWidth:456,background:"#1e2982",backdropFilter:"blur(26px) saturate(180%)",WebkitBackdropFilter:"blur(26px) saturate(180%)",border:"1px solid rgba(255,255,255,.16)",borderRadius:28,display:"flex",zIndex:20,padding:6,gap:4,overflowX:"auto",boxShadow:"0 16px 44px rgba(0,0,0,.55)"}}>
      {items.map(({k,i,l})=>{const on=page===k; return(
        <button key={k} onClick={()=>setPage(k)} style={{flex:1,minWidth:52,border:"none",borderRadius:22,display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"9px 2px 8px",cursor:"pointer",background:on?"#4f46e5":"transparent",color:on?"#ffffff":"#d1d5db",fontWeight:on?800:600}}>
          <span style={{fontSize:20,display:"flex"}}>{i}</span>
          <span style={{fontSize:11.5,whiteSpace:"nowrap"}}>{l}</span>
        </button>);})}
    </div>
  );
}

function TabBar({tabs, active, onChange}) {
  return(
    <div style={{background:"linear-gradient(135deg,rgba(67,56,202,.16),rgba(14,116,144,.12))",backdropFilter:"blur(14px) saturate(170%)",WebkitBackdropFilter:"blur(14px) saturate(170%)",border:"1px solid rgba(255,255,255,.75)",boxShadow:"0 4px 18px rgba(15,23,42,.08), inset 0 1px 0 rgba(255,255,255,.9)",borderRadius:16,display:"flex",padding:4,marginBottom:12,gap:4}}>
      {tabs.map(([k,l])=>{const on=active===k; return(
        <button key={k} onClick={()=>onChange(k)} style={{flex:1,borderRadius:12,padding:"8px 6px",minHeight:38,cursor:"pointer",fontWeight:700,fontSize:13,...(on?{background:"linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,.55))",backdropFilter:"blur(10px)",WebkitBackdropFilter:"blur(10px)",border:"1px solid rgba(67,56,202,.45)",color:"#312e81",boxShadow:"0 4px 14px rgba(67,56,202,.22), inset 0 1px 0 #fff"}:{background:"transparent",border:"1px solid transparent",color:"#334155"})}}>{l}</button>);})}
    </div>
  );
}

function Toast({msg, type}) {
  const bg={success:'#15803d',error:C.red,warn:C.amber,info:C.blue}[type]||'#15803d';
  return<div style={{position:"fixed",top:"calc(env(safe-area-inset-top, 0px) + 72px)",left:"50%",transform:"translateX(-50%)",background:bg,color:C.white,padding:"12px 22px",borderRadius:14,fontWeight:700,fontSize:14,zIndex:9999,maxWidth:"90vw",boxShadow:"0 8px 32px rgba(0,0,0,.22)",animation:"fadeUp .3s ease",whiteSpace:"nowrap"}}>{msg}</div>;
}

// ── HELPERS ────────────────────────────────────────────────────────────────
function monthRange() {
  const now=new Date(), y=now.getFullYear(), m=now.getMonth()+1;
  return { from:`${y}-${pad(m)}-01`, to:lastDay(y, m) };
}

function AdminAttendanceTable({ user, notify, activeOrgId }) {
  const [view, setView] = useState("day");
  const [selDate, setSelDate] = useState(today());
  const [selBranch, setSelBranch] = useState("all");
  const [selMonth, setSelMonth] = useState(() => {
    const n = new Date();
    return `${n.getFullYear()}-${pad(n.getMonth() + 1)}`;
  });
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [records, setRecords] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editRec, setEditRec] = useState(null);
  const [editForm, setEditForm] = useState({ cin: "", cout: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [e, b] = await Promise.all([
        GET("/api/employees", { org_id: activeOrgId, ...(user.role==="branch_admin"?{branch_id:user.branch_id}:{}) }),
        GET("/api/branches", { org_id: activeOrgId }),
      ]);
      setEmployees(e || []);
      setBranches(b || []);
    } catch (err) { notify(err.message, "error"); }
    finally { setLoading(false); }
  };

  const loadRecords = async () => {
    try {
      let from, to;
      if (view === "day") { from = selDate; to = selDate; }
      else {
        const [y, m] = selMonth.split("-").map(Number);
        from = `${y}-${pad(m)}-01`;
        to = lastDay(y, m);
      }
      const [att, lv] = await Promise.all([
        GET("/api/attendance", { from, to, org_id: activeOrgId, ...(user.role==="branch_admin"?{branch_id:user.branch_id}:{}) }),
        GET("/api/leaves", { from, to, org_id: activeOrgId }),
      ]);
      setRecords(att || []);
      setLeaves(lv || []);
    } catch (err) { notify(err.message, "error"); }
  };

  useEffect(() => { if (activeOrgId) loadAll(); }, [activeOrgId]);
  useEffect(() => { if (activeOrgId) loadRecords(); }, [view, selDate, selMonth, activeOrgId]);

  // Get attendance record for employee+date
  // API returns one row per employee per day with check_in_time + check_out_time
  const getRecs = (empId, date) =>
    records.filter(r => r.employee_id === empId && String(r.date).slice(0,10) === date && r.check_in_time)
           .sort((a,b)=>(a.slot||1)-(b.slot||1));
  const getRec = (empId, date) => getRecs(empId, date)[0];

  const getLeave = (empId, date) =>
    leaves.find(l => l.employee_id === empId && String(l.date).slice(0,10) === date);

  const getStatus = (empId, date) => {
    const leave = getLeave(empId, date);
    const dow0 = new Date(date + "T12:00:00").getDay();
    const sOff = dow0 === 0 && !!employees.find(e => e.id === empId)?.sunday_off;
    if (leave && dow0 === 0) {
      const r0 = getRecs(empId, date)[0];
      if (!r0 || !r0.check_in_time) return sOff ? { type: "future", label: "—", color: "#64748b", bg: "#f1f5f9" } : (date > today() ? { type: "future", label: "·", color: "#94a3b8", bg: "#f1f5f9" } : { type: "absent", label: "A", color: "#be123c", bg: "rgba(244,63,94,.26)" });
    }
    if (leave && dow0 !== 0) {
      const lc = { half_day: { label:"H", color:"#6d28d9", bg:"rgba(139,92,246,.16)" }, sick: { label:"SL", color:"#6d28d9", bg:"rgba(139,92,246,.16)" }, casual: { label:"CL", color:"#6d28d9", bg:"rgba(139,92,246,.16)" }, leave: { label:"L", color:"#475569", bg:"rgba(100,116,139,.16)" }, unauthorized: { label:"UL", color:"#b91c1c", bg:"rgba(239,68,68,.14)" }, noshow: { label:"NS", color:"#c2410c", bg:"rgba(234,88,12,.16)" } };
      return { type: "leave", ...(lc[leave.type] || { label: "L", color: "#6d28d9", bg: "rgba(139,92,246,.16)" }) };
    }
    const recs = getRecs(empId, date);
    const rec = recs.find(r=>r.is_late) || recs[0];
    if (rec && rec.check_in_time) {
      return rec.is_late
        ? { type: "late", label: "L", color: "#b45309", bg: "rgba(245,158,11,.26)", rec }
        : { type: "present", label: "P", color: "#15803d", bg: "rgba(34,197,94,.26)", rec };
    }
    if (sOff) return { type: "future", label: "—", color: "#64748b", bg: "#f1f5f9" };
    if (date > today()) return { type: "future", label: "·", color: "#94a3b8", bg: "#f1f5f9" };
    return { type: "absent", label: "A", color: "#be123c", bg: "rgba(244,63,94,.26)" };
  };

  const openEdit = (empId, date, empName) => {
    const rec = getRec(empId, date);
    setEditRec({ employee_id: empId, date, name: empName, by: rec?.admin_edited ? (rec.edited_by_name||"admin") : null, byAt: rec?.edited_at });
    GET("/api/attendance/photos",{employee_id:empId,date}).then(p=>setEditRec(e=>e&&e.employee_id===empId&&e.date===date?{...e,photos:p||[]}:e)).catch(()=>{});
    setEditForm({
      cin: rec?.check_in_time ? String(rec.check_in_time).slice(0, 5) : "",
      cout: rec?.check_out_time ? String(rec.check_out_time).slice(0, 5) : "",
      notes: rec?.notes || "",
    });
  };

  const saveEdit = async () => {
    if (!editRec || !editForm.cin) { notify("Check-in time is required", "error"); return; }
    if (!editForm.notes || !editForm.notes.trim()) { notify("Reason for edit is required", "error"); return; }
    setSaving(true);
    try {
      await POST("/api/attendance/admin-mark", {
        employee_id: editRec.employee_id,
        date: editRec.date,
        check_in_time: editForm.cin,
        check_out_time: editForm.cout || null,
        notes: editForm.notes,
        org_id: activeOrgId,
      });
      notify("Attendance updated ✓");
      setEditRec(null);
      await loadRecords(); // refresh data
    } catch (err) { notify(err.message, "error"); }
    finally { setSaving(false); }
  };

  const clearAtt = async (empId, date) => {
    if (!window.confirm("Remove attendance for this day?")) return;
    try {
      // We mark as absent by removing the record — use a special clear endpoint or set times to null
      await POST("/api/attendance/admin-mark", {
        employee_id: empId, date,
        check_in_time: null, check_out_time: null,
        notes: "Cleared by admin",
        org_id: activeOrgId,
        clear: true,
      });
      notify("Attendance cleared");
      await loadRecords();
    } catch (err) { notify(err.message, "error"); }
  };

  const getDaysInMonth = () => {
    const [y, m] = selMonth.split("-").map(Number);
    const days = [];
    for (let d = 1; d <= new Date(y, m, 0).getDate(); d++)
      days.push(`${y}-${pad(m)}-${pad(d)}`);
    return days;
  };

  let filteredEmps = employees.filter(e => e.role !== "super_admin");
  if (user.role === "branch_admin") filteredEmps = filteredEmps.filter(e => e.branch_id === user.branch_id);
  if (selBranch !== "all") filteredEmps = filteredEmps.filter(e => e.branch_id === selBranch);

  const daySummary = {
    present: filteredEmps.filter(e => ["present","late"].includes(getStatus(e.id, selDate).type)).length,
    absent:  filteredEmps.filter(e => getStatus(e.id, selDate).type === "absent").length,
    leave:   filteredEmps.filter(e => getStatus(e.id, selDate).type === "leave").length,
    late:    filteredEmps.filter(e => getStatus(e.id, selDate).type === "late").length,
  };

  if (loading) return <Spinner />;

  return (
    <div style={{ padding: 20 }}>
      <PageTitle icon="list-checks" title="Attendance" sub="Day and month grid · tap a tile to edit"/>
      <TabBar tabs={[["day","Day view"],["month","Month view"]]} active={view} onChange={setView}/>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        {view === "day"
          ? <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 14, color: "#0f172a", padding: "11px 14px", fontSize: 14, outline: "none", flex: 1 }} type="date" value={selDate} onChange={e => setSelDate(e.target.value)} />
          : <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 14, color: "#0f172a", padding: "11px 14px", fontSize: 14, outline: "none", flex: 1 }} type="month" value={selMonth} onChange={e => setSelMonth(e.target.value)} />
        }
        {user.role!=="branch_admin"&&<select style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 14, color: "#0f172a", padding: "11px 14px", fontSize: 14, outline: "none", flex: 1 }} value={selBranch} onChange={e => setSelBranch(e.target.value)}>
          <option value="all">All branches</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>}
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
        {[["P","Present","#15803d"],["L","Late","#b45309"],["A","Absent","#be123c"],["CL","Casual","#6d28d9"],["UL","Unauth","#be123c"],["NS","No show","#c2410c"]].map(([code,label,c])=>(
          <span key={code} style={{ display:"flex",alignItems:"center",gap:5,fontSize:12.5,color:"#475569",fontWeight:600 }}>
            <span style={{ background:`${c}33`,border:`1px solid ${c}66`,color:c,fontSize:12,padding:"1px 7px",borderRadius:7,fontWeight:700 }}>{code}</span>{label}
          </span>
        ))}
      </div>

      {/* DAY VIEW */}
      {view === "day" && (
        <div>
          <div className="statgrid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            <Tile label="Present" value={daySummary.present} tone="emerald" icon="circle-check"/>
            <Tile label="Absent" value={daySummary.absent} tone="rose" icon="circle-x"/>
            <Tile label="Late" value={daySummary.late} tone="amber" icon="alarm-clock"/>
            <Tile label="On leave" value={daySummary.leave} tone="violet" icon="notebook-pen"/>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(112px,1fr))",gap:10}}>
          {filteredEmps.map(emp => {
            const st = getStatus(emp.id, selDate);
            const recs = getRecs(emp.id, selDate);
            const rec = recs[0];
            const palette={present:["#15803d","#f0fdf4","#86efac"],late:["#b45309","#fffbeb","#fcd34d"],absent:["#be123c","#fff1f2","#fda4af"],leave:["#6d28d9","#f5f3ff","#c4b5fd"],future:["#64748b","#f8fafc","#e2e8f0"]}[st.type]||["#64748b","#f8fafc","#e2e8f0"];
            const [c,bg,bd]=palette;
            const w = rec ? (rec.worked_mins!=null ? Number(rec.worked_mins) : (rec.check_out_time ? Math.max(0,toM(rec.check_out_time)-toM(rec.check_in_time)) : null)) : null;
            return (
              <button key={emp.id} onClick={() => openEdit(emp.id, selDate, emp.name)} title="Tap to edit"
                style={{aspectRatio:"1 / 1",textAlign:"left",background:bg,border:`1.5px solid ${bd}`,borderRadius:14,padding:"10px 9px",display:"flex",flexDirection:"column",justifyContent:"space-between",cursor:"pointer",overflow:"hidden",minWidth:0}}>
                <div style={{width:"100%"}}>
                  <p style={{color:"#0f172a",fontWeight:700,fontSize:13.5,lineHeight:1.2,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{emp.name}</p>
                  <p style={{color:"#475569",fontSize:12,marginTop:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{emp.designation||""}{emp.branch_name?` · ${emp.branch_name}`:""}</p>
                </div>
                <div style={{fontSize:12.5,color:"#334155",lineHeight:1.35,width:"100%"}}>
                  {recs.slice(0,2).map((r,i)=>(
                    <div key={r.id||i}>{recs.length>1&&<b style={{color:"#64748b"}}>S{r.slot||i+1} </b>}<b style={{color:"#4338ca"}}>{String(r.check_in_time).slice(0,5)}</b> → {r.check_out_time?<b style={{color:"#4338ca"}}>{String(r.check_out_time).slice(0,5)}</b>:<b style={{color:"#b45309"}}>on</b>}</div>))}
                  {w!=null&&<div>{Math.floor(w/60)}h {w%60}m{rec&&rec.is_late?` · ${rec.late_mins}m late`:""}</div>}
                  {rec?.admin_edited&&<div style={{color:"#6d28d9"}}>edited</div>}
                  <div style={{marginTop:3,display:"inline-block",background:c,color:"#fff",borderRadius:20,padding:"1px 9px",fontSize:12,fontWeight:700}}>{st.type==="absent"?"Absent":st.type==="present"?"Present":st.type==="late"?"Late":st.type==="leave"?(st.label||"Leave"):"—"}</div>
                </div>
              </button>
            );
          })}
          </div>
          {filteredEmps.length === 0 && <div style={{ textAlign: "center", padding: "50px 20px" }}><p style={{ fontSize: 42, marginBottom: 12 }}>👥</p><p style={{ color: "#475569", fontSize: 15 }}>No employees found</p></div>}
        </div>
      )}

      {/* MONTH VIEW */}
      {view === "month" && (
        <div className="monthscroll" style={{ overflowX: "scroll", background: C.card, borderRadius: 16, padding: 10, maxHeight: "calc(100vh - 250px)", overflowY: "auto" }}>
          <table style={{ borderCollapse: "separate", borderSpacing: 3, minWidth: "100%", fontSize: 12 }}>
            <thead>
              <tr>
                <th style={{ color: "#475569", padding: "8px 10px", textAlign: "left", position: "sticky", left: 0, zIndex: 2, minWidth: 130, background: "#ffffff", borderRadius: 10, fontSize:12, letterSpacing: .5, textTransform: "uppercase" }}>Employee</th>
                {getDaysInMonth().map(ds => {
                  const d = new Date(ds + "T12:00:00");
                  const isSun = d.getDay() === 0;
                  const isToday_ = ds === today();
                  return (
                    <th key={ds} style={{ background: isToday_ ? "linear-gradient(135deg,#4338ca,#0e7490)" : "#f1f5f9", color: isToday_ ? "#ffffff" : isSun ? "#be123c" : "#334155", padding: "5px 2px", textAlign: "center", minWidth: 32, fontSize:12, borderRadius: 9 }}>
                      <div style={{ fontWeight:700 }}>{pad(d.getDate())}</div>
                      <div style={{ opacity: 0.7 }}>{["S","M","T","W","T","F","S"][d.getDay()]}</div>
                    </th>
                  );
                })}
                <th style={{ color: "#475569", padding: "8px 10px", textAlign: "center", fontSize:12, letterSpacing: .5, textTransform: "uppercase" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmps.map((emp) => {
                const days = getDaysInMonth();
                let pCount = 0, aCount = 0, lCount = 0, lateCount = 0;
                const cells = days.map(ds => {
                  const st = getStatus(emp.id, ds);
                  const isSun = new Date(ds + "T12:00:00").getDay() === 0;
                  const dim = st.type === "future" || (isSun && st.type === "absent");
                  if (st.type === "present" || st.type === "late") { pCount++; if (st.type === "late") lateCount++; }
                  else if (st.type === "absent" && !isSun) aCount++;
                  else if (st.type === "leave") lCount++;
                  return (
                    <td key={ds} style={{ textAlign: "center" }}>
                      <button onClick={() => st.type !== "future" && openEdit(emp.id, ds, emp.name)} title={ds}
                        style={{ width: 32, height: 32, background: dim ? "#f1f5f9" : `linear-gradient(160deg,${st.bg},#f1f5f9)`, color: dim ? "#94a3b8" : st.color, border: dim ? "1px solid #f1f5f9" : `1px solid ${st.color}66`, borderRadius: 9, fontSize:12, fontWeight:700, cursor: st.type === "future" ? "default" : "pointer", boxShadow: (st.type==="present"||st.type==="late") ? `0 0 10px ${st.color}22` : "none" }}>
                        {dim ? (isSun && st.type==="absent" ? "—" : "·") : st.label}
                      </button>
                    </td>
                  );
                });
                return (
                  <tr key={emp.id}>
                    <td style={{ padding: "6px 10px", fontWeight: 700, color: "#0f172a", position: "sticky", left: 0, background: "#ffffff", zIndex: 1, borderRadius: 10 }}>
                      <div style={{ whiteSpace: "nowrap" }}>{emp.name}</div>
                      <div style={{ color: "#475569", fontSize:12, fontWeight: 500 }}>{emp.branch_name}</div>
                    </td>
                    {cells}
                    <td style={{ padding: "4px 8px", fontSize:12, whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", gap: 4 }}>
                        <span style={{ background: "rgba(99,102,241,.26)", color: "#4338ca", borderRadius: 7, padding: "2px 6px", fontWeight:700 }}>P {pCount}</span>
                        <span style={{ background: "rgba(244,63,94,.26)", color: "#be123c", borderRadius: 7, padding: "2px 6px", fontWeight:700 }}>A {aCount}</span>
                        <span style={{ background: "rgba(245,158,11,.26)", color: "#b45309", borderRadius: 7, padding: "2px 6px", fontWeight:700 }}>L {lateCount}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit modal */}
      {editRec && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 300 }}>
          <div style={{ background: C.card, borderRadius: "24px 24px 0 0", padding: 24, width: "100%", maxWidth: 480, animation: "slideUp .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <p style={{ color: "#4338ca", fontWeight:700, fontSize: 17 }}>Edit Attendance</p>
                <p style={{ color: "#475569", fontSize: 13 }}>{editRec.name} · {fmtDF(editRec.date)}</p>
                {(editRec.photos||[]).length>0&&<div style={{display:"flex",gap:8,margin:"6px 0"}}>{editRec.photos.map(p=><div key={p.id} style={{textAlign:"center"}}><img src={p.photo} alt="" style={{width:84,height:63,objectFit:"cover",borderRadius:8,border:"1px solid #cbd5e1"}}/><p style={{fontSize:11,color:"#475569",margin:0}}>{p.kind==="in"?"Check in":"Check out"} · {new Date(p.created_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</p></div>)}</div>}
                {editRec.by&&<p style={{ color: "#b45309", fontSize: 12.5, fontWeight: 700, marginTop: 2 }}>✎ Corrected by {editRec.by}{editRec.byAt?` · ${new Date(editRec.byAt).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}`:""}</p>}
              </div>
              <button onClick={() => setEditRec(null)} style={{ background: "rgba(34,197,94,.14)", border: "none", borderRadius: 10, width: 36, height: 36, cursor: "pointer", color: "#15803d", fontSize: 16 }}>✕</button>
            </div>

            <div style={{ background: "#f8fafc", borderRadius: 12, padding: 12, marginBottom: 14, fontSize: 13, color: "#475569" }}>
              Leave check-in and check-out empty to mark as <strong style={{ color: "#b91c1c" }}>Absent</strong>. Fill check-in to mark as <strong style={{ color: "#15803d" }}>Present</strong>.
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ color: "#4338ca", fontSize: 13, fontWeight: 600, marginBottom: 6, display: "block" }}>Check-in time</label>
                <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "12px 14px", fontSize: 14, outline: "none", width: "100%" }}
                  type="time" value={editForm.cin} onChange={e => setEditForm(f => ({ ...f, cin: e.target.value }))} />
              </div>
              <div>
                <label style={{ color: "#4338ca", fontSize: 13, fontWeight: 600, marginBottom: 6, display: "block" }}>Check-out time</label>
                <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "12px 14px", fontSize: 14, outline: "none", width: "100%" }}
                  type="time" value={editForm.cout} onChange={e => setEditForm(f => ({ ...f, cout: e.target.value }))} />
              </div>
            </div>
            {editForm.cin&&editForm.cout&&(toM(editForm.cout)-toM(editForm.cin)>0)&&<WorkedTime cin={editForm.cin} cout={editForm.cout}/>}
            <label style={{ color: "#4338ca", fontSize: 13, fontWeight: 600, marginBottom: 6, display: "block", marginTop: 10 }}>Reason for edit</label>
            <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "12px 14px", fontSize: 14, outline: "none", width: "100%", marginBottom: 12 }}
              placeholder="e.g. Employee forgot to scan" value={editForm.notes} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} />
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ background: "linear-gradient(135deg,#15803d,#16a34a)", border: "none", borderRadius: 14, color: "#fff", padding: "14px 20px", fontSize: 15, fontWeight:700, cursor: "pointer", flex: 1 }}
                onClick={saveEdit} disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </button>
              <button onClick={() => setEditRec(null)}
                style={{ background: C.card, border: "1.5px solid #16a34a", borderRadius: 14, color: "#15803d", padding: "14px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer", flex: 1 }}>
                Cancel
              </button>
            </div>
            {editRec?.is_early_checkout&&!editRec?.early_penalty_waived&&(
              <button style={{...S.btn,background:"#d97706",marginTop:8}}
                onClick={async()=>{try{await PATCH("/api/attendance/"+editRec.id+"/waive-early",{});notify("Early checkout penalty waived ✓");setEditRec(null);await loadRecords();}catch(e){notify(e.message,"error");}}}>
                ✅ Waive early checkout penalty
              </button>
            )}
            </div>
          </div>
        
         )
      }
    </div>
  );
}

// ── LEAVE HISTORY (full audit) ─────────────────────────────────────────────
function AdminLeaveHistory({ user, notify, activeOrgId }) {
  const [leaves, setLeaves] = useState([]);
  const [audit, setAudit] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("current"); // current | audit
  const [selEmp, setSelEmp] = useState("all");
  const [selType, setSelType] = useState("all");
  const [selMonth, setSelMonth] = useState(() => { const n = new Date(); return `${n.getFullYear()}-${pad(n.getMonth() + 1)}`; });
  const [editLeave, setEditLeave] = useState(null);
  const [editForm, setEditForm] = useState({ type: "", reason: "", date: "" });

  const TYPE_CONFIG = {
    casual:       { label: "Casual Leave (paid in quota)",       color: "#1d4ed8", bg: "rgba(59,130,246,.14)" },
    leave:        { label: "Normal Leave (deducted)", color: "#475569", bg: "rgba(100,116,139,.16)" },
    half_day:     { label: "Half Day", color: "#6d28d9", bg: "rgba(139,92,246,.16)" },
    unauthorized: { label: "Unauthorized Leave", color: "#b91c1c", bg: "rgba(239,68,68,.14)" },
    noshow:       { label: "No Show",            color: "#c2410c", bg: "rgba(234,88,12,.16)" },
    sick:         { label: "Sick Leave",         color: "#6d28d9", bg: "rgba(139,92,246,.16)" },
  };

  const ACTION_CONFIG = {
    created: { label: "Created", color: "#15803d", bg: "rgba(34,197,94,.14)" },
    edited:  { label: "Edited",  color: "#b45309", bg: "rgba(245,158,11,.14)" },
    deleted: { label: "Deleted", color: "#b91c1c", bg: "rgba(239,68,68,.14)" },
  };

  const load = async () => {
    setLoading(true);
    try {
      const [y, m] = selMonth.split("-").map(Number);
      const from = `${y}-${pad(m)}-01`;
      const to = lastDay(y, m);
      const [lv, emps, al] = await Promise.all([
        GET("/api/leaves", { from, to, org_id: activeOrgId }),
        GET("/api/employees", { org_id: activeOrgId }),
        GET("/api/leaves/audit", { from, to, org_id: activeOrgId }).catch(() => []),
      ]);
      setLeaves(lv || []);
      setEmployees(emps || []);
      setAudit(al || []);
    } catch (err) { notify(err.message, "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (activeOrgId) load(); }, [activeOrgId, selMonth]);

  const deleteLeave = async (lv) => {
    if (!window.confirm(`Delete this ${lv.type} leave for ${lv.employee_name} on ${fmtD(lv.date)}?`)) return;
    try { await DEL(`/api/leaves/${lv.id}`); notify("Leave deleted ✓"); load(); }
    catch (err) { notify(err.message, "error"); }
  };

  const saveEdit = async () => {
    try {
      await PATCH(`/api/leaves/${editLeave.id}`, editForm);
      notify("Leave updated ✓"); setEditLeave(null); load();
    } catch (err) { notify(err.message, "error"); }
  };

  let list = leaves;
  if (selEmp !== "all") list = list.filter(l => l.employee_id === selEmp);
  if (selType !== "all") list = list.filter(l => l.type === selType);
  list = [...list].sort((a, b) => b.date.localeCompare(a.date));

  const counts = leaves.reduce((acc, l) => { acc[l.type] = (acc[l.type] || 0) + 1; return acc; }, {});

  if (loading) return <Spinner />;

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ color: "#4338ca", fontSize: 22, fontWeight:700, marginBottom: 16 }}>Leave & Penalty History</h2>

      <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "11px 14px", fontSize: 14, outline: "none", width: "100%", marginBottom: 12 }} type="month" value={selMonth} onChange={e => setSelMonth(e.target.value)} />

      {/* Summary */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        {Object.entries(counts).map(([type, count]) => {
          const tc = TYPE_CONFIG[type] || { label: type, color: "#475569", bg: "#f1f5f9" };
          return <span key={type} style={{ background: tc.bg, color: tc.color, fontSize: 12, padding: "4px 12px", borderRadius: 20, fontWeight: 700 }}>{tc.label}: {count}</span>;
        })}
      </div>

      {/* Tabs */}
      <div style={{ background: "rgba(34,197,94,.14)", borderRadius: 14, display: "flex", padding: 4, marginBottom: 16 }}>
        {[["current", `📋 Current Leaves (${list.length})`], ["audit", `🕐 Audit Log (${audit.length})`]].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ flex: 1, background: tab === t ? C.card : "transparent", border: "none", borderRadius: 10, padding: "8px", cursor: "pointer", color: tab === t ? "#15803d" : "#475569", fontWeight: 700, fontSize: 13 }}>{l}</button>
        ))}
      </div>

      {tab === "current" && (
        <div>
          {/* Filters */}
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <select style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "10px 12px", fontSize: 12, outline: "none", flex: 1 }} value={selEmp} onChange={e => setSelEmp(e.target.value)}>
              <option value="all">All employees</option>
              {employees.filter(e => e.role !== "super_admin").map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <select style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "10px 12px", fontSize: 12, outline: "none", flex: 1 }} value={selType} onChange={e => setSelType(e.target.value)}>
              <option value="all">All types</option>
              {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>

          <div className="cardgrid">{list.map(lv => {
            const tc = TYPE_CONFIG[lv.type] || { label: lv.type, color: "#475569", bg: "#f1f5f9" };
            return (
              <div key={lv.id} style={{ background: C.card, borderRadius: 16, padding: "14px 16px", marginBottom: 10, boxShadow: "0 2px 8px #00000066", borderLeft: `4px solid ${tc.color}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <p style={{ color: "#0f172a", fontWeight:700 }}>{lv.employee_name}</p>
                      <span style={{ background: tc.bg, color: tc.color, fontSize:12, padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>{tc.label}</span>
                    </div>
                    <p style={{ color: "#15803d", fontWeight: 700, fontSize: 14 }}>📅 {fmtD(lv.date)}</p>
                    {lv.reason && <p style={{ color: "#475569", fontSize: 13, marginTop: 3 }}>💬 {lv.reason}</p>}
                    {lv.recorded_by_name && <p style={{ color: "#64748b", fontSize:12, marginTop: 4 }}>Recorded by {lv.recorded_by_name}</p>}
                    {lv.created_at && <p style={{ color: "#64748b", fontSize:12 }}>{new Date(lv.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>}
                  </div>
                  <div style={{ display: "flex", gap: 6, marginLeft: 8 }}>
                    <button onClick={() => { setEditLeave(lv); setEditForm({ type: lv.type, reason: lv.reason || "", date: lv.date }); }}
                      style={{ background: C.card, border: "1.5px solid #16a34a", borderRadius: 10, color: "#15803d", padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>✏️</button>
                    <button onClick={() => deleteLeave(lv)}
                      style={{ background: C.card, border: "1.5px solid #dc2626", borderRadius: 10, color: "#dc2626", padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>🗑</button>
                  </div>
                </div>
              </div>
            );
          })}</div>
          {list.length === 0 && <div style={{ textAlign: "center", padding: "50px 20px" }}><p style={{ fontSize: 42, marginBottom: 12 }}>📝</p><p style={{ color: "#475569" }}>No leave records this month</p></div>}
        </div>
      )}

      {tab === "audit" && (
        <div>
          {audit.length === 0 && <div style={{ textAlign: "center", padding: "50px 20px" }}><p style={{ fontSize: 42, marginBottom: 12 }}>🕐</p><p style={{ color: "#475569" }}>No audit events this month</p></div>}
          <div className="cardgrid">{audit.map(a => {
            const ac = ACTION_CONFIG[a.action] || { label: a.action, color: "#475569", bg: "#f1f5f9" };
            const oldD = a.old_data ? (typeof a.old_data === "string" ? JSON.parse(a.old_data) : a.old_data) : null;
            const newD = a.new_data ? (typeof a.new_data === "string" ? JSON.parse(a.new_data) : a.new_data) : null;
            const tc = TYPE_CONFIG[newD?.type || oldD?.type] || { label: newD?.type || oldD?.type, color: "#475569" };
            return (
              <div key={a.id} style={{ background: C.card, borderRadius: 16, padding: "14px 16px", marginBottom: 10, boxShadow: "0 2px 8px #00000066", borderLeft: `4px solid ${ac.color}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div>
                    <p style={{ color: "#0f172a", fontWeight:700 }}>{a.employee_name}</p>
                    <p style={{ color: "#64748b", fontSize: 12 }}>
                      {a.changed_by_name && `by ${a.changed_by_name} · `}
                      {new Date(a.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <span style={{ background: ac.bg, color: ac.color, fontSize: 12, padding: "3px 10px", borderRadius: 20, fontWeight: 700 }}>{ac.label}</span>
                </div>
                {/* Show before → after */}
                {oldD && newD && a.action === "edited" && (
                  <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                    <div style={{ flex: 1, background: "rgba(239,68,68,.14)", borderRadius: 10, padding: "8px 10px" }}>
                      <p style={{ color: "#64748b", fontSize:12, marginBottom: 2 }}>BEFORE</p>
                      <p style={{ color: "#b91c1c", fontSize: 13, fontWeight: 700 }}>{TYPE_CONFIG[oldD.type]?.label || oldD.type}</p>
                      <p style={{ color: "#64748b", fontSize: 12 }}>{fmtD(oldD.date)} {oldD.reason && `· ${oldD.reason}`}</p>
                    </div>
                    <span style={{ alignSelf: "center", fontSize: 18 }}>→</span>
                    <div style={{ flex: 1, background: "rgba(34,197,94,.14)", borderRadius: 10, padding: "8px 10px" }}>
                      <p style={{ color: "#64748b", fontSize:12, marginBottom: 2 }}>AFTER</p>
                      <p style={{ color: "#15803d", fontSize: 13, fontWeight: 700 }}>{TYPE_CONFIG[newD.type]?.label || newD.type}</p>
                      <p style={{ color: "#64748b", fontSize: 12 }}>{fmtD(newD.date)} {newD.reason && `· ${newD.reason}`}</p>
                    </div>
                  </div>
                )}
                {a.action === "created" && newD && (
                  <p style={{ color: "#475569", fontSize: 13 }}>{TYPE_CONFIG[newD.type]?.label} on {fmtD(newD.date)}{newD.reason && ` · ${newD.reason}`}</p>
                )}
                {a.action === "deleted" && oldD && (
                  <p style={{ color: "#475569", fontSize: 13, textDecoration: "line-through" }}>{TYPE_CONFIG[oldD.type]?.label} on {fmtD(oldD.date)}{oldD.reason && ` · ${oldD.reason}`}</p>
                )}
              </div>
            );
          })}</div>
        </div>
      )}

      {/* Edit modal */}
      {editLeave && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 300 }}>
          <div style={{ background: C.card, borderRadius: "24px 24px 0 0", padding: 24, width: "100%", maxWidth: 480, animation: "slideUp .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <p style={{ color: "#4338ca", fontWeight:700, fontSize: 17 }}>Edit Leave</p>
                <p style={{ color: "#475569", fontSize: 13 }}>{editLeave.employee_name}</p>
              </div>
              <button onClick={() => setEditLeave(null)} style={{ background: "rgba(34,197,94,.14)", border: "none", borderRadius: 10, width: 36, height: 36, cursor: "pointer", color: "#15803d", fontSize: 16 }}>✕</button>
            </div>
            <label style={{ color: "#4338ca", fontSize: 13, fontWeight: 600, marginBottom: 6, display: "block" }}>Leave type</label>
            <select style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "12px 14px", fontSize: 14, outline: "none", width: "100%", marginBottom: 10 }} value={editForm.type} onChange={e => setEditForm(f => ({ ...f, type: e.target.value }))}>
              {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <label style={{ color: "#4338ca", fontSize: 13, fontWeight: 600, marginBottom: 6, display: "block" }}>Date</label>
            <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "12px 14px", fontSize: 14, outline: "none", width: "100%", marginBottom: 10 }} type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} />
            <label style={{ color: "#4338ca", fontSize: 13, fontWeight: 600, marginBottom: 6, display: "block" }}>Reason</label>
            <input style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, color: "#0f172a", padding: "12px 14px", fontSize: 14, outline: "none", width: "100%", marginBottom: 12 }} placeholder="Reason" value={editForm.reason} onChange={e => setEditForm(f => ({ ...f, reason: e.target.value }))} />
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ background: "linear-gradient(135deg,#15803d,#16a34a)", border: "none", borderRadius: 14, color: "#fff", padding: "14px 20px", fontSize: 15, fontWeight:700, cursor: "pointer", flex: 1 }} onClick={saveEdit}>Save changes</button>
              <button onClick={() => setEditLeave(null)} style={{ background: C.card, border: "1.5px solid #16a34a", borderRadius: 14, color: "#15803d", padding: "14px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer", flex: 1 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── DAILY BOARD ────────────────────────────────────────────────────────────
function AdminDailyBoard({ notify, activeOrgId }) {
  const [date, setDate] = useState(today());
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selBranch, setSelBranch] = useState("all");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("present");

  const load = async () => {
    setLoading(true);
    try {
      const [e, r, lv, b] = await Promise.all([
        GET("/api/employees", { org_id: activeOrgId }),
        GET("/api/attendance", { date, org_id: activeOrgId }),
        GET("/api/leaves", { from: date, to: date, org_id: activeOrgId }),
        GET("/api/branches", { org_id: activeOrgId }),
      ]);
      setEmployees((e || []).filter(x => x.role !== "super_admin" && (x.status||"active") === "active"));
      setRecords(r || []);
      setLeaves(lv || []);
      setBranches(b || []);
    } catch (err) { notify(err.message, "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (activeOrgId) load(); }, [activeOrgId, date]);

  let emps = employees;
  if (selBranch !== "all") emps = emps.filter(e => e.branch_id === selBranch);

  const getEmpStatus = (emp) => {
    const rec = records.find(r => r.employee_id === emp.id && r.check_in_time);
    const leave = leaves.find(l => l.employee_id === emp.id);
    const sun = new Date().getDay() === 0;
    if (sun && !rec) return emp.sunday_off ? { status: "leave", type: "holiday", reason: "Weekly off" } : { status: "absent" };
    if (leave && !(sun && !emp.sunday_off)) return { status: "leave", type: leave.type, reason: leave.reason };
    if (rec) return {
      status: rec.is_late ? "late" : "present", rec,
      cin: String(rec.check_in_time || "").slice(0, 5),
      cout: String(rec.check_out_time || "").slice(0, 5),
      lateMins: rec.late_mins, workedMins: rec.worked_mins,
    };
    return { status: "absent" };
  };

  const present = emps.filter(e => ["present","late"].includes(getEmpStatus(e).status));
  const absent  = emps.filter(e => getEmpStatus(e).status === "absent");
  const onLeave = emps.filter(e => getEmpStatus(e).status === "leave");
  const late    = emps.filter(e => getEmpStatus(e).status === "late");

  const currentList = { present, late, absent, leave: onLeave }[tab] || [];

  const statusColor = { present: "#15803d", late: "#b45309", absent: "#b91c1c", leave: "#6d28d9" };

  if (loading) return <Spinner />;

  const TC={present:["#15803d","#f0fdf4","#86efac"],late:["#b45309","#fffbeb","#fcd34d"],absent:["#be123c","#fff1f2","#fda4af"],leave:["#6d28d9","#f5f3ff","#c4b5fd"]};
  const order={late:0,present:1,leave:2,absent:3};
  const shown=(tab==="all"?emps:tab==="present"?currentList.filter(x=>getEmpStatus(x).status==="present"):currentList).slice().sort((p,q)=>order[getEmpStatus(p).status]-order[getEmpStatus(q).status]||String(p.name).localeCompare(String(q.name)));
  return (
    <div style={{ padding: "14px 16px" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
        <input style={{ background: "#fff", border: "1.5px solid #cbd5e1", borderRadius: 10, color: "#0f172a", padding: "0 12px", height: 38, fontSize: 13.5, outline: "none" }} type="date" value={date} onChange={e => setDate(e.target.value)} />
        <select style={{ background: "#fff", border: "1.5px solid #cbd5e1", borderRadius: 10, color: "#0f172a", padding: "0 10px", height: 38, fontSize: 13.5, outline: "none" }} value={selBranch} onChange={e => setSelBranch(e.target.value)}>
          <option value="all">All branches</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        {[["all","All",emps.length,"#0f172a"],["present","Present",present.length-late.length,"#15803d"],["late","Late",late.length,"#b45309"],["absent","Absent",absent.length,"#be123c"],["leave","Leave",onLeave.length,"#6d28d9"]].map(([k,l,n,c])=>(
          <button key={k} onClick={()=>setTab(k)} style={{height:38,padding:"0 14px",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:13,border:`1.5px solid ${tab===k?c:"#e2e8f0"}`,background:tab===k?`${c}14`:"#fff",color:c}}>{l} <span style={{fontWeight:700}}>{n}</span></button>))}
        <button onClick={load} style={{height:38,padding:"0 14px",borderRadius:10,border:"1.5px solid #cbd5e1",background:"#fff",color:"#4338ca",fontWeight:700,fontSize:13,cursor:"pointer"}}><Ic n="refresh-cw" size={14}/> Refresh</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(112px,1fr))",gap:10}}>
        {shown.map(emp=>{
          const es=getEmpStatus(emp); const [c,bg,bd]=TC[es.status]||TC.absent;
          const w=es.workedMins!=null?`${Math.floor(es.workedMins/60)}h ${es.workedMins%60}m`:"";
          return(
            <div key={emp.id} style={{aspectRatio:"1 / 1",background:bg,border:`1.5px solid ${bd}`,borderRadius:14,padding:"10px 9px",display:"flex",flexDirection:"column",justifyContent:"space-between",overflow:"hidden",minWidth:0}}>
              <div>
                <p style={{color:"#0f172a",fontWeight:700,fontSize:13.5,lineHeight:1.2,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{emp.name}</p>
                <p style={{color:"#475569",fontSize:12,marginTop:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{emp.designation||"Staff"}</p>
              </div>
              <div style={{fontSize:12.5,color:"#334155",lineHeight:1.35}}>
                {(es.status==="present"||es.status==="late")&&<>
                  <div>In <b style={{color:"#4338ca"}}>{es.cin}</b>{es.cout?<> · Out <b style={{color:"#4338ca"}}>{es.cout}</b></>:<b style={{color:"#b45309"}}> · in</b>}</div>
                  {w&&<div>{w}</div>}
                </>}
                {es.status==="leave"&&<div style={{color:"#6d28d9",fontWeight:600}}>{es.type||"Leave"}</div>}
                <div style={{marginTop:3,display:"inline-block",background:c,color:"#fff",borderRadius:20,padding:"1px 9px",fontSize:12,fontWeight:700}}>{es.status==="present"?"Present":es.status==="late"?`Late ${es.lateMins||0}m`:es.status==="absent"?"Absent":"Leave"}</div>
              </div>
            </div>);
        })}
      </div>
      {shown.length===0&&<p style={{textAlign:"center",color:"#475569",padding:40}}>No employees in this view</p>}
    </div>
  );
}

function EmpAdvances({ user, notify }) {
  const [advances, setAdvances] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: "", reason: "", needed_by_date: "", is_emergency: false });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const load = async () => {
    try {
      const [adv, sett] = await Promise.all([
        GET("/api/advances"),
        GET("/api/orgs/"+user.org_id+"/settings"),
      ]);
      setAdvances(adv || []);
      setSettings(sett || {});
    } catch (e) { notify(e.message, "error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const noticeDays = settings.advance_notice_days || 5;
  const maxAmount = settings.max_advance_amount || 10000;

  // Check if request date is within 5 days notice
  const isWithinNotice = form.needed_by_date
    ? (new Date(form.needed_by_date) - new Date()) / (1000 * 60 * 60 * 24) < noticeDays
    : false;

  const submit = async () => {
    if (!form.amount || !form.reason) { notify("Amount and reason required", "error"); return; }
    if (Number(form.amount) > maxAmount) { notify(`Max advance is ${fmt(maxAmount)}`, "error"); return; }
    if (isWithinNotice && !form.is_emergency) {
      notify(`Advances must be requested ${noticeDays} days in advance. Mark as emergency if urgent.`, "warn");
      return;
    }
    try {
      await POST("/api/advances", { ...form, amount: Number(form.amount), org_id: user.org_id });
      notify("Advance request submitted ✓");
      setShowForm(false);
      setForm({ amount: "", reason: "", needed_by_date: "", is_emergency: false });
      load();
    } catch (e) { notify(e.message, "error"); }
  };

  const STATUS_COLORS = {
    pending:    { color: "#b45309", bg: "rgba(245,158,11,.14)", label: "Pending" },
    approved:   { color: "#15803d", bg: "rgba(34,197,94,.14)", label: "Approved" },
    rejected:   { color: "#b91c1c", bg: "rgba(239,68,68,.14)", label: "Rejected" },
    paid:       { color: "#6d28d9", bg: "rgba(139,92,246,.16)", label: "Paid" },
    recovering: { color: "#1d4ed8", bg: "rgba(59,130,246,.14)", label: "Recovering" },
    recovered:  { color: "#475569", bg: "#f1f5f9", label: "Recovered" },
  };

  const totalPending = advances.filter(a => ["approved","paid","recovering"].includes(a.status))
    .reduce((s, a) => s + (Number(a.amount) - Number(a.recovered_amount || 0)), 0);

  if (loading) return <Spinner />;

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ color: C.g800, fontSize: 22, fontWeight:700, marginBottom: 4 }}>Salary Advances</h2>

      {/* Policy notice */}
      <div style={{ background: "rgba(245,158,11,.10)", border: "1px solid #b45309", borderRadius: 14, padding: 14, marginBottom: 16 }}>
        <p style={{ color: "#b45309", fontWeight: 700, fontSize: 13, marginBottom: 4 }}>📋 Advance Policy</p>
        <p style={{ color: "#78350f", fontSize: 12, lineHeight: 1.6 }}>
          • Requests must be made <strong>{noticeDays} days in advance</strong><br />
          • Maximum advance: <strong>{fmt(maxAmount)}</strong><br />
          • Emergency requests can be made anytime — mark as emergency<br />
          • Amount deducted from salary over agreed months
        </p>
      </div>

      {/* Balance summary */}
      {totalPending > 0 && (
        <div style={{ background: `linear-gradient(135deg,${C.h8},${C.h6})`, borderRadius: 18, padding: 18, marginBottom: 16 }}>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 12 }}>Outstanding advance balance</p>
          <p style={{ color: C.white, fontSize: 28, fontWeight:700 }}>{fmt(totalPending)}</p>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>Being recovered from your salary</p>
        </div>
      )}

      <button onClick={() => setShowForm(!showForm)}
        style={{ ...S.btn, marginBottom: 16, background: showForm ? C.gr500 : `linear-gradient(135deg,${C.h7},${C.h5})` }}>
        {showForm ? "Cancel" : "+ Request Salary Advance"}
      </button>

      {/* Request form */}
      {showForm && (
        <div style={{ background: C.card, borderRadius: 20, padding: 20, marginBottom: 16, boxShadow: `0 2px 12px rgba(15,23,42,.10)` }}>
          <p style={{ color: C.g800, fontWeight:700, fontSize: 15, marginBottom: 14 }}>New advance request</p>

          <label style={S.label}>Amount needed (₹)</label>
          <input style={S.input} type="number" placeholder={`Max ${fmt(maxAmount)}`} value={form.amount} onChange={e => f("amount", e.target.value)} />

          <label style={S.label}>Reason for advance</label>
          <input style={S.input} placeholder="Explain why you need this advance" value={form.reason} onChange={e => f("reason", e.target.value)} />

          <label style={S.label}>Needed by date</label>
          <input style={S.input} type="date" value={form.needed_by_date} onChange={e => f("needed_by_date", e.target.value)} />

          {isWithinNotice && (
            <div style={{ background: "rgba(239,68,68,.14)", borderRadius: 12, padding: 12, marginBottom: 12 }}>
              <p style={{ color: "#b91c1c", fontWeight: 700, fontSize: 13 }}>
                ⚠ This date is within {noticeDays} days. Mark as emergency if urgent.
              </p>
            </div>
          )}

          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", marginBottom: 16 }}>
            <input type="checkbox" checked={form.is_emergency} onChange={e => f("is_emergency", e.target.checked)}
              style={{ accentColor: C.red, width: 18, height: 18 }} />
            <div>
              <span style={{ color: C.red, fontWeight: 700, fontSize: 14 }}>🚨 Emergency request</span>
              <p style={{ color: C.gr500, fontSize: 12 }}>For urgent situations — will go directly to org admin</p>
            </div>
          </label>

          <button style={S.btn} onClick={submit}>Submit request</button>
        </div>
      )}

      {/* Advance history */}
      <h3 style={{ color: C.g800, fontWeight:700, fontSize: 15, marginBottom: 12 }}>My advance history</h3>
      {advances.map(adv => {
        const sc = STATUS_COLORS[adv.status] || STATUS_COLORS.pending;
        const balance = Number(adv.amount) - Number(adv.recovered_amount || 0);
        return (
          <div key={adv.id} style={{ background: C.card, borderRadius: 18, padding: 16, marginBottom: 12, boxShadow: `0 2px 8px rgba(15,23,42,.10)`, borderLeft: `4px solid ${sc.color}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div>
                <p style={{ color: C.gr900, fontWeight:700, fontSize: 16 }}>{fmt(adv.amount)}</p>
                <p style={{ color: C.gr500, fontSize: 12 }}>Requested {fmtD(adv.requested_date)}</p>
              </div>
              <div style={{ display: "flex", gap: 6, flexDirection: "column", alignItems: "flex-end" }}>
                <span style={{ background: sc.bg, color: sc.color, fontSize: 12, padding: "3px 10px", borderRadius: 20, fontWeight: 700 }}>{sc.label}</span>
                {adv.is_emergency && <span style={{ background: "rgba(239,68,68,.14)", color: "#b91c1c", fontSize:12, padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>🚨 Emergency</span>}
              </div>
            </div>
            <p style={{ color: C.gr700, fontSize: 13, marginBottom: 4 }}>💬 {adv.reason}</p>
            {adv.payment_date && <p style={{ color: C.g600, fontSize: 12 }}>✅ Paid on {fmtD(adv.payment_date)} via {adv.bank_used || "—"}</p>}
            {adv.rejected_reason && <p style={{ color: C.red, fontSize: 12 }}>❌ {adv.rejected_reason}</p>}
            {["recovering", "paid"].includes(adv.status) && (
              <div style={{ background: C.g50, borderRadius: 10, padding: 10, marginTop: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: C.gr500, fontSize: 12 }}>Recovered</span>
                  <span style={{ color: C.g600, fontWeight: 700, fontSize: 12 }}>{fmt(adv.recovered_amount || 0)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: C.gr500, fontSize: 12 }}>Balance</span>
                  <span style={{ color: balance > 0 ? C.red : C.g600, fontWeight: 700, fontSize: 12 }}>{fmt(balance)}</span>
                </div>
                <div style={{ background: C.g200, borderRadius: 6, height: 5, marginTop: 8 }}>
                  <div style={{ background: C.h6, height: 5, borderRadius: 6, width: `${Math.min(100, ((Number(adv.recovered_amount) / Number(adv.amount)) * 100))}%` }} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      {advances.length === 0 && <Empty icon="💰" msg="No advance requests yet" />}
    </div>
  );
}

// ── ADMIN ADVANCES ────────────────────────────────────────────
function AdminAdvances({ user, notify, activeOrgId }) {
  const [advances, setAdvances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({ payment_date: today(), payment_notes: "", bank_used: "", recovery_months: 1 });
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  // Manual payment recording
  const [showManual, setShowManual] = useState(false);
  const [manForm, setManForm] = useState({ employee_id: "", amount: "", reason: "", payment_date: today(), payment_notes: "", bank_used: "", is_emergency: true, recovery_months: 1 });
  const mf = (k, v) => setManForm(p => ({ ...p, [k]: v }));

  const BANKS = ["Cash", "SBI", "HDFC", "ICICI", "Axis", "Kotak", "Bank of Baroda", "Canara Bank", "PNB", "Other"];

  const STATUS_COLORS = {
    pending:    { color: "#b45309", bg: "rgba(245,158,11,.14)", label: "Pending" },
    approved:   { color: "#15803d", bg: "rgba(34,197,94,.14)", label: "Approved" },
    rejected:   { color: "#b91c1c", bg: "rgba(239,68,68,.14)", label: "Rejected" },
    paid:       { color: "#6d28d9", bg: "rgba(139,92,246,.16)", label: "Paid" },
    recovering: { color: "#1d4ed8", bg: "rgba(59,130,246,.14)", label: "Recovering" },
    recovered:  { color: "#475569", bg: "#f1f5f9", label: "Recovered" },
  };

  const load = async () => {
    setLoading(true);
    try {
      const [adv, emps] = await Promise.all([
        GET("/api/advances", { org_id: activeOrgId }),
        GET("/api/employees", { org_id: activeOrgId }),
      ]);
      setAdvances(adv || []);
      setEmployees((emps || []).filter(e => e.role !== "super_admin"));
    } catch (e) { notify(e.message, "error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (activeOrgId) load(); }, [activeOrgId]);

  const approve = async (adv) => {
    try {
      await PATCH(`/api/advances/${adv.id}`, { status: "approved" });
      notify("Advance approved ✓"); load();
    } catch (e) { notify(e.message, "error"); }
  };

  const reject = async () => {
    try {
      await PATCH(`/api/advances/${rejectModal.id}`, { status: "rejected", rejected_reason: rejectReason });
      notify("Advance rejected"); setRejectModal(null); setRejectReason(""); load();
    } catch (e) { notify(e.message, "error"); }
  };

  const recordPayment = async () => {
    try {
      await PATCH(`/api/advances/${payModal.id}`, {
        status: "recovering",
        payment_date: payForm.payment_date,
        payment_notes: payForm.payment_notes,
        bank_used: payForm.bank_used,
        recovery_months: Number(payForm.recovery_months),
        monthly_recovery: Number(payModal.amount) / Number(payForm.recovery_months),
      });
      notify("Payment recorded ✓"); setPayModal(null); load();
    } catch (e) { notify(e.message, "error"); }
  };

  const recordManual = async () => {
    if (!manForm.employee_id || !manForm.amount) { notify("Employee and amount required", "error"); return; }
    try {
      await POST("/api/advances/manual", { ...manForm, amount: Number(manForm.amount), org_id: activeOrgId, status: "recovering", recorded_by: user.id });
      notify("Payment recorded ✓"); setShowManual(false); setManForm({ employee_id: "", amount: "", reason: "", payment_date: today(), payment_notes: "", bank_used: "", is_emergency: true, recovery_months: 1 });
      load();
    } catch (e) { notify(e.message, "error"); }
  };

  const tabs = ["pending", "approved", "recovering", "all"];
  const filtered = tab === "all" ? advances : advances.filter(a => a.status === tab);
  const pendingCount = advances.filter(a => a.status === "pending").length;
  const totalOutstanding = advances.filter(a => ["recovering", "paid", "approved"].includes(a.status))
    .reduce((s, a) => s + Math.max(0, Number(a.amount) - Number(a.recovered_amount || 0)), 0);

  if (loading) return <Spinner />;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ color: C.g800, fontSize: 22, fontWeight:700 }}>Salary Advances</h2>
        <button onClick={() => setShowManual(!showManual)}
          style={{ ...S.btn, width: "auto", padding: "8px 14px", fontSize: 12, background: showManual ? C.gr500 : C.violet }}>
          {showManual ? "Cancel" : "+ Record Payment"}
        </button>
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        <div style={{ background: C.amber + "20", border: `1px solid ${C.amber}`, borderRadius: 16, padding: 14 }}>
          <p style={{ color: C.amber, fontWeight:700, fontSize: 22 }}>{pendingCount}</p>
          <p style={{ color: C.gr500, fontSize: 12 }}>Pending approval</p>
        </div>
        <div style={{ background: C.red + "15", border: `1px solid ${C.red}`, borderRadius: 16, padding: 14 }}>
          <p style={{ color: C.red, fontWeight:700, fontSize: 18 }}>{fmt(totalOutstanding)}</p>
          <p style={{ color: C.gr500, fontSize: 12 }}>Total outstanding</p>
        </div>
      </div>

      {/* Manual payment recording */}
      {showManual && (
        <div style={{ background: "rgba(139,92,246,.16)", border: `1px solid ${C.violet}`, borderRadius: 20, padding: 20, marginBottom: 16 }}>
          <p style={{ color: C.violet, fontWeight:700, fontSize: 15, marginBottom: 4 }}>Record a cash/bank payment given</p>
          <p style={{ color: "#7c3aed99", fontSize: 12, marginBottom: 14 }}>Use this when you gave money directly without a prior request</p>

          <label style={S.label}>Employee</label>
          <select style={S.select} value={manForm.employee_id} onChange={e => mf("employee_id", e.target.value)}>
            <option value="">Select employee</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.name} — {e.branch_name}</option>)}
          </select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div><label style={S.label}>Amount (₹)</label><input style={S.input} type="number" placeholder="Amount" value={manForm.amount} onChange={e => mf("amount", e.target.value)} /></div>
            <div><label style={S.label}>Payment date</label><input style={S.input} type="date" value={manForm.payment_date} onChange={e => mf("payment_date", e.target.value)} /></div>
          </div>

          <label style={S.label}>Bank / payment method</label>
          <select style={S.select} value={manForm.bank_used} onChange={e => mf("bank_used", e.target.value)}>
            <option value="">Select bank / method</option>
            {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>

          <label style={S.label}>Reason / notes</label>
          <input style={S.input} placeholder="Reason for advance" value={manForm.reason} onChange={e => mf("reason", e.target.value)} />

          <input style={S.input} placeholder="Additional notes" value={manForm.payment_notes} onChange={e => mf("payment_notes", e.target.value)} />

          <label style={S.label}>Recover over (months)</label>
          <select style={S.select} value={manForm.recovery_months} onChange={e => mf("recovery_months", e.target.value)}>
            {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} month{n > 1 ? "s" : ""} — {manForm.amount ? fmt(Number(manForm.amount) / n) : "₹—"}/month</option>)}
          </select>

          <button style={S.btn} onClick={recordManual}>Record payment</button>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, overflowX: "auto" }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ background: tab === t ? C.h6 : C.g100, border: "none", borderRadius: 20, padding: "7px 14px", cursor: "pointer", color: tab === t ? C.white : C.gr500, fontWeight: 700, fontSize: 12, whiteSpace: "nowrap", textTransform: "capitalize" }}>
            {t === "pending" ? `⏳ Pending (${pendingCount})` : t === "recovering" ? "🔄 Recovering" : t === "all" ? "📋 All" : "✅ Approved"}
          </button>
        ))}
      </div>

      {filtered.map(adv => {
        const sc = STATUS_COLORS[adv.status] || STATUS_COLORS.pending;
        const balance = Number(adv.amount) - Number(adv.recovered_amount || 0);
        const empName = employees.find(e => e.id === adv.employee_id)?.name || adv.employee_name || "—";
        return (
          <div key={adv.id} style={{ background: C.card, borderRadius: 18, padding: 16, marginBottom: 14, boxShadow: `0 2px 10px rgba(15,23,42,.10)`, borderLeft: `4px solid ${sc.color}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <p style={{ color: C.gr900, fontWeight:700, fontSize: 15 }}>{empName}</p>
                  {adv.is_emergency && <span style={{ background: "rgba(239,68,68,.14)", color: C.red, fontSize:12, padding: "2px 7px", borderRadius: 20, fontWeight: 700 }}>🚨 Emergency</span>}
                </div>
                <p style={{ color: C.gr500, fontSize: 12 }}>Requested {fmtD(adv.requested_date)}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ color: C.gr900, fontWeight:700, fontSize: 18 }}>{fmt(adv.amount)}</p>
                <span style={{ background: sc.bg, color: sc.color, fontSize:12, padding: "2px 9px", borderRadius: 20, fontWeight: 700 }}>{sc.label}</span>
              </div>
            </div>

            <p style={{ color: C.gr700, fontSize: 13, marginBottom: 8 }}>💬 {adv.reason}</p>
            {adv.needed_by_date && <p style={{ color: C.gr500, fontSize: 12, marginBottom: 6 }}>📅 Needed by: {fmtDF(adv.needed_by_date)}</p>}
            {adv.payment_date && (
              <div style={{ background: "rgba(34,197,94,.10)", borderRadius: 10, padding: 10, marginBottom: 10 }}>
                <p style={{ color: C.g700, fontSize: 12, fontWeight: 700 }}>✅ Paid {fmtD(adv.payment_date)} via {adv.bank_used || "—"}</p>
                {adv.payment_notes && <p style={{ color: C.gr500, fontSize: 12 }}>{adv.payment_notes}</p>}
                <p style={{ color: C.g600, fontSize: 12 }}>Recovery: {fmt(adv.monthly_recovery || 0)}/month × {adv.recovery_months} months</p>
              </div>
            )}

            {["recovering", "paid"].includes(adv.status) && (
              <div style={{ background: C.g50, borderRadius: 10, padding: 10, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: C.gr500, fontSize: 12 }}>Recovered: {fmt(adv.recovered_amount || 0)}</span>
                  <span style={{ color: balance > 0 ? C.red : C.g600, fontWeight: 700, fontSize: 12 }}>Balance: {fmt(balance)}</span>
                </div>
                <div style={{ background: C.g200, borderRadius: 6, height: 6 }}>
                  <div style={{ background: C.h6, height: 6, borderRadius: 6, width: `${Math.min(100, (Number(adv.recovered_amount) / Number(adv.amount)) * 100)}%` }} />
                </div>
              </div>
            )}

            {adv.status === "pending" && (
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ ...S.btn, flex: 1, background: C.h6, padding: "10px" }} onClick={() => approve(adv)}>✓ Approve</button>
                <button style={{ ...S.btn, flex: 1, background: C.red, padding: "10px" }} onClick={() => { setRejectModal(adv); setRejectReason(""); }}>✕ Reject</button>
              </div>
            )}
            {adv.status === "approved" && (
              <button style={{ ...S.btn, background: C.violet, padding: "10px" }} onClick={() => { setPayModal(adv); setPayForm({ payment_date: today(), payment_notes: "", bank_used: "", recovery_months: 1 }); }}>
                💳 Record Payment
              </button>
            )}
            {(user.role === "super_admin" || user.role === "org_admin") && adv.status === "recovering" && (
              <button style={{ ...S.outline, width: "100%", marginTop: 8 }} onClick={() => { setPayModal(adv); setPayForm({ payment_date: today(), payment_notes: "", bank_used: adv.bank_used || "", recovery_months: adv.recovery_months || 1 }); }}>
                ✏️ Edit payment details
              </button>
            )}
          </div>
        );
      })}
      {filtered.length === 0 && <Empty icon="💰" msg="No advances in this category" />}

      {/* Payment modal */}
      {payModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 300 }}>
          <div style={{ background: C.card, borderRadius: "24px 24px 0 0", padding: 24, width: "100%", maxWidth: 480, animation: "slideUp .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <p style={{ color: C.g800, fontWeight:700, fontSize: 17 }}>Record Payment</p>
                <p style={{ color: C.gr500, fontSize: 13 }}>{fmt(payModal.amount)} advance</p>
              </div>
              <button onClick={() => setPayModal(null)} style={S.iconBtn}>✕</button>
            </div>

            <label style={S.label}>Payment date</label>
            <input style={S.input} type="date" value={payForm.payment_date} onChange={e => setPayForm(f => ({ ...f, payment_date: e.target.value }))} />

            <label style={S.label}>Bank / payment method</label>
            <select style={S.select} value={payForm.bank_used} onChange={e => setPayForm(f => ({ ...f, bank_used: e.target.value }))}>
              <option value="">Select bank / method</option>
              {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>

            <label style={S.label}>Recovery period</label>
            <select style={S.select} value={payForm.recovery_months} onChange={e => setPayForm(f => ({ ...f, recovery_months: e.target.value }))}>
              {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} month{n > 1 ? "s" : ""} — {fmt(Number(payModal.amount) / n)}/month</option>)}
            </select>

            <label style={S.label}>Notes</label>
            <input style={S.input} placeholder="Any additional notes" value={payForm.payment_notes} onChange={e => setPayForm(f => ({ ...f, payment_notes: e.target.value }))} />

            <button style={S.btn} onClick={recordPayment}>Save payment record</button>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 300 }}>
          <div style={{ background: C.card, borderRadius: "24px 24px 0 0", padding: 24, width: "100%", maxWidth: 480, animation: "slideUp .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <p style={{ color: C.g800, fontWeight:700, fontSize: 17 }}>Reject advance</p>
              <button onClick={() => setRejectModal(null)} style={S.iconBtn}>✕</button>
            </div>
            <label style={S.label}>Reason for rejection</label>
            <input style={S.input} placeholder="Explain why this is being rejected" value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
            <button style={{ ...S.btn, background: C.red }} onClick={reject}>Reject advance</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── ATTENDANCE CALENDAR ───────────────────────────────────────
function AttendanceCalendar({ user, notify, isAdmin, activeOrgId }) {
  const [selMonth, setSelMonth] = useState(() => { const n = new Date(); return `${n.getFullYear()}-${pad(n.getMonth() + 1)}`; });
  const [selEmp, setSelEmp] = useState(isAdmin ? "" : user.id);
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      GET("/api/employees", { org_id: activeOrgId || user.org_id })
        .then(e => setEmployees((e || []).filter(x => x.role !== "super_admin")))
        .catch(() => {});
    }
  }, [activeOrgId]);

  useEffect(() => {
    if (!selEmp) return;
    setLoading(true);
    const [y, m] = selMonth.split("-").map(Number);
    const from = `${y}-${pad(m)}-01`;
    const to = lastDay(y, m);
    Promise.all([
      GET("/api/attendance", { from, to, employee_id: selEmp, org_id: activeOrgId || user.org_id }),
      GET("/api/leaves", { from, to, employee_id: selEmp, org_id: activeOrgId || user.org_id }),
    ]).then(([att, lv]) => { setRecords(att || []); setLeaves(lv || []); })
      .catch(e => notify(e.message, "error"))
      .finally(() => setLoading(false));
  }, [selEmp, selMonth]);

  const [y, m] = selMonth.split("-").map(Number);
  const firstDay = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();

  const getDayStatus = (day) => {
    const ds = `${y}-${pad(m)}-${pad(day)}`;
    const d = new Date(ds + "T12:00:00");
    const sunOff = isAdmin ? !!employees.find(e => e.id === selEmp)?.sunday_off : !!user.sunday_off;
    const recS = records.find(r => String(r.date).split("T")[0] === ds && r.check_in_time);
    if (d.getDay() === 0) {
      if (recS) return recS.is_late ? "late" : "present";
      if (sunOff) return "sunday";
      return d <= new Date() ? "absent" : "future";
    }
    const leave = leaves.find(l => String(l.date).split("T")[0] === ds);
    if (leave && leave.type === "half_day") return "half";
    if (leave) return leave.type === "casual" ? "casual" : leave.type === "unauthorized" ? "unauthorized" : "leave";
    const rec = records.find(r => String(r.date).split("T")[0] === ds && r.check_in_time);
    if (rec) return rec.is_late ? "late" : "present";
    if (d <= new Date()) return "absent";
    return "future";
  };

  const DAY_STYLES = {
    present:      { bg: "rgba(34,197,94,.14)", color: "#15803d", border: "#e2e8f0", label: "P" },
    late:         { bg: "rgba(245,158,11,.14)", color: "#b45309", border: "#b45309", label: "L" },
    absent:       { bg: "rgba(239,68,68,.14)", color: "#b91c1c", border: "#b91c1c", label: "A" },
    casual:       { bg: "rgba(139,92,246,.16)", color: "#6d28d9", border: "#6d28d9", label: "CL" },
    unauthorized: { bg: "rgba(239,68,68,.14)", color: "#b91c1c", border: "#b91c1c", label: "UL" },
    leave:        { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1", label: "L" },
    half:         { bg: "rgba(139,92,246,.10)", color: "#6d28d9", border: "#8b5cf6", label: "H" },
    sunday:       { bg: "#f1f5f9", color: "#cbd5e1", border: "#e2e8f0", label: "—" },
    future:       { bg: "#fff", color: "#cbd5e1", border: "#f1f5f9", label: "" },
  };

  // Summary counts
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const counts = days.reduce((acc, d) => {
    const st = getDayStatus(d);
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  const empName = isAdmin
    ? employees.find(e => e.id === selEmp)?.name || "Employee"
    : user.name;

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ color: C.g800, fontSize: 22, fontWeight:700, marginBottom: 16 }}>Attendance Calendar</h2>

      <input style={{ ...S.input, marginBottom: 10 }} type="month" value={selMonth} onChange={e => setSelMonth(e.target.value)} />

      {isAdmin && (
        <select style={{ ...S.select, marginBottom: 14 }} value={selEmp} onChange={e => setSelEmp(e.target.value)}>
          <option value="">Select employee</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name} — {e.branch_name}</option>)}
        </select>
      )}

      {/* Legend */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {Object.entries(DAY_STYLES).filter(([k]) => !["future"].includes(k)).map(([k, v]) => (
          <span key={k} style={{ display: "flex", alignItems: "center", gap: 4, fontSize:12, color: C.gr500 }}>
            <span style={{ width: 14, height: 14, background: v.bg, border: `1px solid ${v.border}`, borderRadius: 3, display: "inline-block" }} />{v.label === "P" ? "Present" : v.label === "L" && k === "late" ? "Late" : v.label === "A" ? "Absent" : v.label === "CL" ? "Casual" : v.label === "UL" ? "Unauth" : v.label === "—" ? "Sunday" : "Leave"}
          </span>
        ))}
      </div>

      {/* Summary row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 16 }}>
        {[["Present", (counts.present || 0) + (counts.late || 0), "#15803d"],
          ["Late", counts.late || 0, "#b45309"],
          ["Absent", counts.absent || 0, "#b91c1c"],
          ["Leave", (counts.casual || 0) + (counts.unauthorized || 0) + (counts.leave || 0) + (counts.half || 0)*0.5, "#6d28d9"]
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: C.card, borderRadius: 12, padding: "10px 6px", textAlign: "center", boxShadow: `0 2px 6px rgba(15,23,42,.10)` }}>
            <p style={{ color: c, fontSize: 20, fontWeight:700 }}>{v}</p>
            <p style={{ color: C.gr500, fontSize:12 }}>{l}</p>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      {(!selEmp && isAdmin) ? (
        <div style={{ textAlign: "center", padding: "40px 20px", color: C.gr500 }}>Select an employee to view their calendar</div>
      ) : loading ? <Spinner /> : (
        <div style={{ background: C.card, borderRadius: 20, padding: 16, boxShadow: `0 2px 12px rgba(15,23,42,.10)` }}>
          <p style={{ color: C.g800, fontWeight:700, marginBottom: 12, textAlign: "center" }}>
            {empName} — {new Date(y, m - 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </p>
          {/* Day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, marginBottom: 4 }}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <div key={d} style={{ textAlign: "center", fontSize:12, color: d === "Sun" ? C.red : C.gr500, fontWeight: 700, padding: "4px 0" }}>{d}</div>
            ))}
          </div>
          {/* Calendar cells */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 }}>
            {/* Empty cells for first week offset */}
            {Array.from({ length: firstDay }, (_, i) => <div key={`e${i}`} />)}
            {days.map(day => {
              const st = getDayStatus(day);
              const ds = DAY_STYLES[st] || DAY_STYLES.future;
              const rec = records.find(r => String(r.date).split("T")[0] === `${y}-${pad(m)}-${pad(day)}`);
              const isToday = day === new Date().getDate() && m === new Date().getMonth() + 1 && y === new Date().getFullYear();
              return (
                <div key={day} title={rec ? `In: ${String(rec.check_in_time || "").slice(0, 5)} Out: ${String(rec.check_out_time || "").slice(0, 5)}` : ""}
                  style={{ background: ds.bg, border: `1.5px solid ${isToday ? C.g600 : ds.border}`, borderRadius: 8, padding: "6px 2px", textAlign: "center", cursor: rec ? "pointer" : "default", position: "relative" }}>
                  <div style={{ fontSize:12, color: C.gr500, marginBottom: 2 }}>{day}</div>
                  <div style={{ fontSize:12, color: ds.color, fontWeight: 700 }}>{ds.label}</div>
                  {isToday && <div style={{ position: "absolute", top: 2, right: 2, width: 5, height: 5, background: C.h6, borderRadius: "50%" }} />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── HIERARCHY TABLE ───────────────────────────────────────────
function HierarchyTable({ user, notify, activeOrgId }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);
  const canEdit = user?.role==="super_admin"||user?.role==="org_admin";
  const load = () => GET("/api/employees", { org_id: activeOrgId }).then(e => setEmployees(e || [])).catch(err => notify(err.message, "error")).finally(()=>setLoading(false));
  useEffect(() => { if (activeOrgId) load(); }, [activeOrgId]);

  const live = employees.filter(e => e.role!=="super_admin" && e.is_active!==false && !["terminated","relieved","absconded","suspended"].includes(e.status));
  const byId = {}; live.forEach(e => { byId[e.id] = e; });
  const rank = { org_admin:0, branch_admin:1, employee:2 };
  const kids = {};
  live.forEach(e => { const p = e.manager_id && byId[e.manager_id] ? e.manager_id : "root"; (kids[p] = kids[p] || []).push(e); });
  Object.values(kids).forEach(a => a.sort((x,y) => (rank[x.role]??3)-(rank[y.role]??3) || String(x.name).localeCompare(String(y.name))));
  const isDesc = (anc, id) => { const st=[anc]; while(st.length){ const x=st.pop(); for(const c of (kids[x]||[])){ if(c.id===id) return true; st.push(c.id);} } return false; };

  const move = async (id, to) => {
    const e = byId[id]; if (!e || !canEdit) return;
    if (to===id || (to && isDesc(id, to))) { notify("Cannot report to own subordinate", "error"); return; }
    if ((e.manager_id||null) === (to||null)) { setSel(null); return; }
    try {
      await PATCH(`/api/employees/${id}`, { manager_id: to || null });
      notify(`${e.name} → ${to ? byId[to].name : "top level"} ✓`);
      setSel(null); load();
    } catch (er) { notify(er.message, "error"); }
  };

  const chip = (e) => {
    const n = (kids[e.id]||[]).length, isSel = sel===e.id, isOver = over===e.id;
    return (
      <div key={e.id} draggable={canEdit}
        onDragStart={ev => { setDragId(e.id); ev.dataTransfer.effectAllowed="move"; ev.dataTransfer.setData("text/plain", e.id); }}
        onDragEnd={() => { setDragId(null); setOver(null); }}
        onDragOver={ev => { if (canEdit && dragId && dragId!==e.id) { ev.preventDefault(); ev.stopPropagation(); setOver(e.id); } }}
        onDragLeave={() => setOver(o => o===e.id ? null : o)}
        onDrop={ev => { ev.preventDefault(); ev.stopPropagation(); const id = ev.dataTransfer.getData("text/plain") || dragId; setOver(null); setDragId(null); move(id, e.id); }}
        onClick={() => { if (!canEdit) return; if (sel && sel!==e.id) move(sel, e.id); else setSel(isSel ? null : e.id); }}
        style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"4px 12px 4px 5px", borderRadius:999, background:isOver?"#d1fae5":isSel?"#fef3c7":"#fff", border:`1.5px solid ${isOver?"#4338ca":isSel?"#b45309":"#cbd5e1"}`, cursor:canEdit?"grab":"default", opacity:dragId===e.id?.4:1, boxShadow:"0 1px 2px rgba(15,23,42,.06)", userSelect:"none" }}>
        <GenderAvatar g={e.gender} size={32} photo={e.photo}/>
        <div style={{ lineHeight:1.15 }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#0f172a", whiteSpace:"nowrap" }}>{e.name}</div>
          <div style={{ fontSize:12, color:"#475569", whiteSpace:"nowrap" }}>{ROLE_CFG[e.role]?.label||""}{e.designation?` · ${e.designation}`:""}{n?` · ${n} report${n>1?"s":""}`:""}</div>
        </div>
      </div>
    );
  };
  const tree = (e) => {
    const ch = kids[e.id]||[];
    const leaves = ch.filter(c => !(kids[c.id]||[]).length), subs = ch.filter(c => (kids[c.id]||[]).length);
    return (
      <div key={e.id} style={{ marginBottom:10 }}>
        {chip(e)}
        {ch.length>0 && (
          <div style={{ borderLeft:"2px solid #94a3b8", marginLeft:20, paddingLeft:16, marginTop:6 }}>
            {leaves.length>0 && <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:subs.length?10:0 }}>{leaves.map(chip)}</div>}
            {subs.map(tree)}
          </div>
        )}
      </div>
    );
  };
  const roots = kids.root || [];
  const top = roots.filter(r => (kids[r.id]||[]).length || r.role!=="employee");
  const loose = roots.filter(r => !top.includes(r));

  const zone = (id, children, label) => (
    <div onDragOver={ev => { if (canEdit && dragId) { ev.preventDefault(); setOver(id); } }} onDragLeave={() => setOver(o => o===id ? null : o)}
      onDrop={ev => { ev.preventDefault(); const x = ev.dataTransfer.getData("text/plain") || dragId; setOver(null); setDragId(null); move(x, null); }}
      onClick={() => { if (sel && canEdit) move(sel, null); }}
      style={{ border:`2px dashed ${over===id?"#4338ca":"#94a3b8"}`, background:over===id?"#eef2ff":"#f8fafc", borderRadius:14, padding:12, marginTop:6 }}>
      <p style={{ color:"#475569", fontSize:12.5, fontWeight:700, marginBottom:8, textTransform:"uppercase", letterSpacing:.4 }}>{label}</p>
      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>{children}</div>
    </div>
  );

  if (loading) return <Spinner />;
  return (
    <div style={{ padding:"14px 16px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap", marginBottom:12 }}>
        <p style={{ color:"#334155", fontSize:13.5, fontWeight:600, flex:1, minWidth:240 }}>
          {canEdit ? "Drag a person onto their manager to change the reporting line. On touch screens, tap a person, then tap the manager." : "Reporting lines (view only)."}
        </p>
        {[["Leave requests","Branch Admin"],["Advances","Org Admin"],["Emergency","Super / Org Admin"]].map(([t,a]) => (
          <span key={t} style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, padding:"4px 10px", fontSize:12.5, color:"#334155" }}>{t} → <b style={{ color:"#4338ca" }}>{a}</b></span>
        ))}
        {sel && <button onClick={() => setSel(null)} style={{ ...S.outline, height:34, padding:"0 12px", fontSize:12.5 }}>Cancel selection</button>}
      </div>
      <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:16, padding:16 }}>
        {top.length>0 ? top.map(tree) : <p style={{ color:"#64748b", fontSize:13 }}>No managers yet — drag people under each other below.</p>}
        {(loose.length>0 || dragId || sel) && zone("loose", loose.map(chip), loose.length ? "No manager set (drop here to remove a manager)" : "Drop here to remove manager")}
      </div>
    </div>
  );
}


// ── RESET PASSWORD (Admin) ────────────────────────────────────
function ResetPasswordBox({empId, empName, notify}) {
  const [show,setShow]=useState(false);
  const [newPw,setNewPw]=useState("");
  const [loading,setLoading]=useState(false);
  const reset=async()=>{
    if(!newPw||newPw.length<4){notify("Minimum 4 characters","error");return;}
    setLoading(true);
    try{
      await POST("/api/employees/"+empId+"/reset-password",{password:newPw});
      notify(`✅ Password reset for ${empName}`);
      setShow(false);setNewPw("");
    }catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };
  return(
    <div style={{marginTop:12,background:"rgba(245,158,11,.10)",border:"1px solid #b45309",borderRadius:14,padding:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <p style={{color:"#b45309",fontWeight:700,fontSize:13}}>🔑 Reset Password</p>
        <button onClick={()=>setShow(!show)} style={{background:"rgba(245,158,11,.14)",border:"1px solid #b45309",borderRadius:8,padding:"4px 12px",cursor:"pointer",color:"#b45309",fontWeight:700,fontSize:12}}>{show?"Cancel":"Reset"}</button>
      </div>
      {show&&(
        <div style={{marginTop:10}}>
          <label style={S.label}>New password for {empName}</label>
          <input style={S.input} type="password" placeholder="Min 4 characters" value={newPw} onChange={e=>setNewPw(e.target.value)}/>
          <button style={{...S.btn,background:"#d97706"}} onClick={reset} disabled={loading}>{loading?"Saving...":"Set new password"}</button>
          <p style={{color:"#b45309",fontSize:12,marginTop:6}}>⚠ Share this password securely with the employee</p>
        </div>
      )}
    </div>
  );
}

// ── CHANGE PASSWORD (Employee) ────────────────────────────────
function ChangePasswordBox({notify}) {
  const [form,setForm]=useState({current:"",newPw:"",confirm:""});
  const [loading,setLoading]=useState(false);
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));
  const submit=async()=>{
    if(!form.current||!form.newPw){notify("Fill all fields","error");return;}
    if(form.newPw!==form.confirm){notify("Passwords don't match","error");return;}
    if(form.newPw.length<4){notify("Minimum 4 characters","error");return;}
    setLoading(true);
    try{
      await POST("/api/auth/change-password",{current_password:form.current,new_password:form.newPw});
      notify("✅ Password changed successfully");
      setForm({current:"",newPw:"",confirm:""});
    }catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };
  return(
    <div>
      <label style={S.label}>Current password</label>
      <input style={S.input} type="password" placeholder="Current password" value={form.current} onChange={e=>f("current",e.target.value)}/>
      <label style={S.label}>New password</label>
      <input style={S.input} type="password" placeholder="New password (min 4 chars)" value={form.newPw} onChange={e=>f("newPw",e.target.value)}/>
      <label style={S.label}>Confirm new password</label>
      <input style={S.input} type="password" placeholder="Confirm new password" value={form.confirm} onChange={e=>f("confirm",e.target.value)}/>
      <button style={S.btn} onClick={submit} disabled={loading}>{loading?"Saving...":"Change Password"}</button>
    </div>
  );
}


// ── BRANCH ADMIN PERSONAL VIEW ────────────────────────────────
function BranchAdminPersonalView({user, notify, page, setPage}) {
  // same check-in / check-out experience as employees (shared component)
  const p = ["home","shifts","history","salary","advances","calendar","profile"].includes(page) ? page : "home";
  return <EmpApp user={user} notify={notify} page={p} setPage={setPage} embedded/>;
}


// ── DEVICE BLOCK MANAGER ─────────────────────────────────────
function DeviceBlockManager({notify, activeOrgId}) {
  const [blocks,setBlocks]=useState([]);
  const [employees,setEmployees]=useState([]);
  const [loading,setLoading]=useState(false);
  const [selEmp,setSelEmp]=useState("");
  const [show,setShow]=useState(false);

  const load=async()=>{
    setLoading(true);
    try{
      const [b,e]=await Promise.all([
        GET("/api/device-blocks",{org_id:activeOrgId}),
        GET("/api/employees",{org_id:activeOrgId}),
      ]);
      setBlocks(b||[]);
      setEmployees((e||[]).filter(x=>x.role==="employee"||x.role==="branch_admin"));
    }catch(err){notify(err.message,"error");}
    finally{setLoading(false);}
  };

  const clearOne=async(empId)=>{
    try{await PATCH("/api/device-blocks/clear",{employee_id:empId,org_id:activeOrgId});notify("Device block cleared ✓");load();}
    catch(err){notify(err.message,"error");}
  };

  const clearAll=async()=>{
    if(!window.confirm("Clear all device fingerprints for today?")) return;
    try{await PATCH("/api/device-blocks/clear",{clear_all:true,org_id:activeOrgId});notify("All blocks cleared ✓");load();}
    catch(err){notify(err.message,"error");}
  };

  return(
    <div style={{background:C.card,borderRadius:20,padding:20,marginTop:16,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
        <p style={{color:C.g800,fontWeight:700,fontSize:15}}>🔒 Device Blocks</p>
        <button onClick={()=>{setShow(!show);if(!show)load();}} style={{background:C.g100,border:"none",borderRadius:8,padding:"6px 12px",cursor:"pointer",color:C.g700,fontWeight:700,fontSize:12}}>{show?"Hide":"Manage"}</button>
      </div>
      <p style={{color:C.gr500,fontSize:12,marginBottom:show?12:0}}>Clear device block if an employee can't mark attendance</p>
      {show&&(
        <div>
          {loading?<Spinner/>:(
            <>
              {blocks.filter(b=>Number(b.unique_employees)>1).length>0&&(
                <div style={{background:"rgba(239,68,68,.14)",borderRadius:12,padding:12,marginBottom:12}}>
                  <p style={{color:C.red,fontWeight:700,fontSize:13,marginBottom:6}}>⚠ Shared device detected today</p>
                  {blocks.filter(b=>Number(b.unique_employees)>1).map((b,i)=>(
                    <p key={i} style={{color:C.red,fontSize:12}}>Same device: {Array.isArray(b.employees)?b.employees.join(", "):b.employees}</p>
                  ))}
                </div>
              )}
              <label style={S.label}>Clear block for specific employee</label>
              <select style={S.select} value={selEmp} onChange={e=>setSelEmp(e.target.value)}>
                <option value="">Select employee</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name} — {e.branch_name}</option>)}
              </select>
              <div style={{display:"flex",gap:8}}>
                <button style={{...S.btn,flex:1,background:C.amber,padding:"10px"}} onClick={()=>{if(!selEmp){notify("Select employee","error");return;}clearOne(selEmp);}}>🔓 Clear employee</button>
                <button style={{...S.btn,flex:1,background:C.red,padding:"10px"}} onClick={clearAll}>🗑 Clear all today</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}


// ── NOTIFICATION BELL ─────────────────────────────────────────
function NotificationBell({user}) {
  const [count, setCount] = useState(0);
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen] = useState(false);

  const loadCount = async () => {
    try {
      const r = await GET("/api/notifications/count");
      setCount(r.count || 0);
      // Update PWA badge
      if('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready.catch(()=>null);
        reg?.active?.postMessage({type:'SET_BADGE', count: r.count||0});
      }
      if('setAppBadge' in navigator) navigator.setAppBadge(r.count||0).catch(()=>{});
    } catch(e) {}
  };

  const loadNotifs = async () => {
    try {
      const r = await GET("/api/notifications");
      setNotifs(r||[]);
    } catch(e) {}
  };

  const markRead = async () => {
    try {
      await PATCH("/api/notifications/read", {});
      setCount(0);
      if('clearAppBadge' in navigator) navigator.clearAppBadge().catch(()=>{});
      if('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready.catch(()=>null);
        reg?.active?.postMessage({type:'CLEAR_BADGE'});
      }
      loadNotifs();
    } catch(e) {}
  };

  useEffect(() => {
    loadCount();
    const interval = setInterval(loadCount, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  const TYPE_ICON = {
    approval_request: '⏰', approval_decision: '✅',
    advance_request: '💰', shift_request: '🔄',
  };

  return(
    <div style={{position:"relative"}}>
      <button onClick={()=>{setOpen(!open);if(!open){loadNotifs();markRead();}}}
        style={{background:"#18181b",border:"1px solid #3f3f46",color:"#e5e7eb",borderRadius:12,width:38,height:38,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
        <span style={{fontSize:18}}>🔔</span>
        {count>0&&<span style={{position:"absolute",top:-4,right:-4,background:"#dc2626",color:"#fff",fontSize:12,fontWeight:700,borderRadius:10,minWidth:18,height:18,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 4px"}}>{count>9?"9+":count}</span>}
      </button>
      {open&&(
        <div style={{position:"absolute",right:0,top:46,width:300,background:C.card,borderRadius:16,boxShadow:"0 8px 32px rgba(0,0,0,0.18)",zIndex:200,maxHeight:400,overflowY:"auto"}}>
          <div style={{padding:"12px 16px",borderBottom:"1px solid #f0faf4",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <p style={{color:"#4338ca",fontWeight:700,fontSize:14}}>Notifications</p>
            <button onClick={()=>setOpen(false)} style={{background:"none",border:"none",cursor:"pointer",color:"#475569",fontSize:16}}>✕</button>
          </div>
          {notifs.length===0
            ? <p style={{color:"#475569",fontSize:13,padding:"20px",textAlign:"center"}}>No notifications</p>
            : notifs.map(n=>(
              <div key={n.id} style={{padding:"12px 16px",borderBottom:"1px solid #f8fafc",background:n.is_read?C.card:"#f8fafc"}}>
                <div style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                  <span style={{fontSize:18}}>{TYPE_ICON[n.type]||"🔔"}</span>
                  <div style={{flex:1}}>
                    <p style={{color:"#0f172a",fontWeight:700,fontSize:13}}>{n.title}</p>
                    <p style={{color:"#475569",fontSize:12}}>{n.body}</p>
                    <p style={{color:"#64748b",fontSize:12,marginTop:2}}>{new Date(n.created_at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</p>
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

// ── SERVICE WORKER & PUSH REGISTRATION ───────────────────────
async function registerPush(userId) {
  try {
    if(!('serviceWorker' in navigator)||!('PushManager' in window)) return;
    const reg = await navigator.serviceWorker.register('/sw.js');
    const vapidRes = await GET("/api/push/vapid-public-key");
    if(!vapidRes.key) return;
    const permission = await Notification.requestPermission();
    if(permission !== 'granted') return;
    const existing = await reg.pushManager.getSubscription();
    if(existing) {
      await POST("/api/push/subscribe", existing.toJSON());
      return;
    }
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: vapidRes.key,
    });
    await POST("/api/push/subscribe", sub.toJSON());
  } catch(e) { console.log('Push registration skipped:', e.message); }
}


// ── DEVICE RESET BOX (Admin) ──────────────────────────────────
function DeviceResetBox({empId, empName, notify}) {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasDevice, setHasDevice] = useState(null);

  useEffect(()=>{
    if(show) {
      GET("/api/devices").then(devs=>{
        const emp = devs.find(d=>d.id===empId);
        setHasDevice(!!emp?.registered_device_fp);
      }).catch(()=>{});
    }
  },[show]);

  const reset = async () => {
    if(!window.confirm(`Reset registered device for ${empName}? They can register a new device on their next check-in.`)) return;
    setLoading(true);
    try {
      await PATCH("/api/devices/"+empId+"/reset", {});
      notify(`✅ Device reset for ${empName} — they can register a new device`);
      setShow(false); setHasDevice(false);
    } catch(e) { notify(e.message,"error"); }
    finally { setLoading(false); }
  };

  return(
    <div style={{marginTop:8,background:"rgba(59,130,246,.14)",border:"1px solid #1d4ed8",borderRadius:14,padding:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <p style={{color:"#1d4ed8",fontWeight:700,fontSize:13}}>📱 Registered Device</p>
        <button onClick={()=>setShow(!show)} style={{background:"rgba(59,130,246,.16)",border:"1px solid #1d4ed8",borderRadius:8,padding:"4px 12px",cursor:"pointer",color:"#1d4ed8",fontWeight:700,fontSize:12}}>{show?"Hide":"View"}</button>
      </div>
      {show&&(
        <div style={{marginTop:10}}>
          <p style={{color:"#1d4ed8",fontSize:13,marginBottom:10}}>
            {hasDevice===null?"Checking..." : hasDevice ? "✅ Device registered — employee can check in" : "⚠ No device registered — will register on next check-in"}
          </p>
          {hasDevice&&<button style={{...S.btn,background:"#1d4ed8",padding:"10px"}} onClick={reset} disabled={loading}>{loading?"Resetting...":"🔄 Reset device"}</button>}
          <p style={{color:"#475569",fontSize:12,marginTop:6}}>After reset, employee must use their phone to check in — that phone becomes their new registered device</p>
        </div>
      )}
    </div>
  );
}


// ── JOB CATEGORIES MANAGER ────────────────────────────────────
function JobCategoriesManager({notify, activeOrgId}) {
  const [cats, setCats] = useState([]);
  const [loadErr, setLoadErr] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({name:"",working_days_type:26,sunday_off:true,cl_per_month:2,sl_per_month:1,paid_off_days:0,description:""});
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));

  const load=async()=>{
    GET("/api/job-categories",{org_id:activeOrgId}).then(c=>{setCats(c||[]);setLoadErr("");}).catch(e=>setLoadErr(e.message||"Could not load"));
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const save=async()=>{
    if(!form.name){notify("Category name required","error");return;}
    try{
      const catData={...form,sunday_off:form.weekly_off!=="none",org_id:activeOrgId};
      if(editing) await PATCH(`/api/job-categories/${editing}`,catData);
      else await POST("/api/job-categories",catData);
      notify("Category saved ✓"); setShow(false); setEditing(null);
      setForm({name:"",working_days_type:26,weekly_off:"sunday",sunday_off:true,cl_per_month:2,sl_per_month:1,paid_off_days:0,description:""});
      load();
    }catch(e){notify(e.message,"error");}
  };

  const del=async(id)=>{
    if(!window.confirm("Delete this category?")) return;
    try{await DEL(`/api/job-categories/${id}`);notify("Deleted");load();}
    catch(e){notify(e.message,"error");}
  };

  const startEdit=(cat)=>{
    setEditing(cat.id);
    setForm({name:cat.name,working_days_type:cat.working_days_type,weekly_off:cat.weekly_off||"sunday",sunday_off:cat.sunday_off,cl_per_month:cat.cl_per_month,sl_per_month:cat.sl_per_month,paid_off_days:cat.paid_off_days,description:cat.description||""});
    setShow(true);
  };

  return(
    <div style={{background:C.card,borderRadius:20,padding:20,marginTop:16,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <p style={{color:C.g800,fontWeight:700,fontSize:15}}>👔 Job Categories</p>{loadErr&&<p style={{color:"#be123c",fontSize:13,fontWeight:700}}>Could not load: {loadErr}</p>}
        <button onClick={()=>{setShow(!show);setEditing(null);setForm({name:"",working_days_type:26,weekly_off:"sunday",sunday_off:true,cl_per_month:2,sl_per_month:1,paid_off_days:0,description:""}); }}
          style={{background:C.g100,border:"none",borderRadius:8,padding:"6px 12px",cursor:"pointer",color:C.g700,fontWeight:700,fontSize:12}}>
          {show&&!editing?"Cancel":"+ Add Category"}
        </button>
      </div>
      <p style={{color:C.gr500,fontSize:12,marginBottom:12}}>Define working schedules and leave entitlements per staff type</p>

      {!cats.length&&!loadErr&&<p style={{color:"#475569",fontSize:13,marginBottom:8}}>No categories yet. Create one "Sunday off" and one "7-day working".</p>}
      {cats.map(cat=>(
        <div key={cat.id} style={{background:C.g50,borderRadius:14,padding:12,marginBottom:8,border:`1px solid ${C.g200}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div>
              <p style={{color:C.g800,fontWeight:700,fontSize:14}}>{cat.name}</p>
              <p style={{color:C.gr500,fontSize:12}}>
                {cat.sunday_off?"Sunday off":"7-day working"} · {cat.working_days_type} days
              </p>
              <div style={{display:"flex",gap:6,marginTop:4,flexWrap:"wrap"}}>
                <span style={{background:"rgba(34,197,94,.14)",color:"#15803d",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>CL: {cat.cl_per_month}/mo</span>
                <span style={{background:"rgba(59,130,246,.14)",color:"#1d4ed8",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>SL: {cat.sl_per_month}/mo</span>
                {cat.paid_off_days>0&&<span style={{background:"rgba(245,158,11,.14)",color:"#b45309",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>Paid off: {cat.paid_off_days}/mo</span>}
              </div>
            </div>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>startEdit(cat)} style={{background:C.card,border:`1px solid ${C.g300}`,borderRadius:8,padding:"4px 10px",cursor:"pointer",color:C.g700,fontSize:12}}>✏️</button>
              <button onClick={()=>del(cat.id)} style={{background:C.card,border:"1px solid #b91c1c",borderRadius:8,padding:"4px 10px",cursor:"pointer",color:C.red,fontSize:12}}>🗑</button>
            </div>
          </div>
        </div>
      ))}

      {/* Add/Edit form */}
      {show&&(
        <div style={{background:"#f8fafc",borderRadius:14,padding:16,marginTop:8,border:`1px solid ${C.g300}`}}>
          <p style={{color:C.g800,fontWeight:700,marginBottom:12}}>{editing?"Edit Category":"New Category"}</p>
          <label style={S.label}>Category name</label>
          <input style={S.input} placeholder="e.g. Admin Staff, Kitchen Staff" value={form.name} onChange={e=>f("name",e.target.value)}/>
          <label style={S.label}>Working days per month</label>
          <input style={S.input} type="number" min="1" max="31" placeholder="e.g. 26, 28, 30" value={form.working_days_type} onChange={e=>f("working_days_type",Number(e.target.value))}/>
          <label style={S.label}>Weekly holiday</label>
          <select style={S.select} value={form.weekly_off} onChange={e=>f("weekly_off",e.target.value)}>
            <option value="none">No weekly off — work all days</option>
            <option value="sunday">Sunday off only</option>
            <option value="saturday_sunday">Saturday + Sunday off</option>
          </select>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
            <div>
              <label style={S.label}>CL/month</label>
              <input style={S.input} type="number" min="0" max="30" value={form.cl_per_month} onChange={e=>f("cl_per_month",Number(e.target.value))}/>
            </div>
            <div>
              <label style={S.label}>SL/month</label>
              <input style={S.input} type="number" min="0" max="30" value={form.sl_per_month} onChange={e=>f("sl_per_month",Number(e.target.value))}/>
            </div>
            <div>
              <label style={S.label}>Paid off/mo</label>
              <input style={S.input} type="number" min="0" max="10" value={form.paid_off_days} onChange={e=>f("paid_off_days",Number(e.target.value))}/>
            </div>
          </div>
          <label style={S.label}>Description (optional)</label>
          <input style={S.input} placeholder="e.g. Full-time kitchen staff" value={form.description} onChange={e=>f("description",e.target.value)}/>
          <button style={S.btn} onClick={save}>Save category</button>
        </div>
      )}
    </div>
  );
}

// ── LIVE WORKING CLOCK ────────────────────────────────────────
function WorkingClock({cinTime}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(()=>{
    if(!cinTime) return;
    const cinStr = String(cinTime).slice(0,5);
    const [ch,cm] = cinStr.split(':').map(Number);
    const cinDate = new Date();
    cinDate.setHours(ch,cm,0,0);

    const tick=()=>{
      const now = new Date();
      const diff = Math.floor((now - cinDate)/1000);
      setElapsed(Math.max(0,diff));
    };
    tick();
    const interval = setInterval(tick, 30000); // update every 30s
    return ()=>clearInterval(interval);
  },[cinTime]);

  const h = Math.floor(elapsed/3600);
  const m = Math.floor((elapsed%3600)/60);

  return(
    <div style={{background:`linear-gradient(135deg,${C.h7},${C.h5})`,borderRadius:16,padding:"12px 16px",marginBottom:12,display:"flex",alignItems:"center",gap:12}}>
      <span style={{fontSize:24}}>⏱</span>
      <div>
        <p style={{color:"rgba(255,255,255,0.7)",fontSize:12}}>Working time</p>
        <p style={{color:"#fff",fontWeight:700,fontSize:20}}>{h}h {pad(m)}m</p>
      </div>
    </div>
  );
}


function WorkedTime({cin, cout}) {
  const mins = toM(cout) - toM(cin);
  const h = Math.floor(mins / 60);
  const m = mins - (h * 60);
  return <p style={{color:"#15803d",fontSize:13,margin:"8px 0"}}>{"⏱ Worked: "+h+"h "+m+"m"}</p>;
}

// ── BRAND MANAGER ─────────────────────────────────────────────
function BrandManager({notify, activeOrgId}) {
  const [brands, setBrands] = useState([]);
  const [loadErr, setLoadErr] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({name:"", description:""});
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));

  const load=()=>GET("/api/brands",{org_id:activeOrgId}).then(b=>{setBrands(b||[]);setLoadErr("");}).catch(e=>setLoadErr(e.message||"Could not load"));
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const save=async()=>{
    if(!form.name){notify("Brand name required","error");return;}
    try{
      if(editing) await PATCH("/api/brands/"+editing,form);
      else await POST("/api/brands",{...form,org_id:activeOrgId});
      notify("Brand saved ✓"); setShow(false); setEditing(null);
      setForm({name:"",description:""}); load();
    }catch(e){notify(e.message,"error");}
  };

  return(
    <div style={{background:C.card,borderRadius:20,padding:20,marginTop:16,boxShadow:`0 2px 10px rgba(15,23,42,.10)`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <p style={{color:C.g800,fontWeight:700,fontSize:15}}>🏷 Brands</p>{loadErr&&<p style={{color:"#be123c",fontSize:13,fontWeight:700,marginBottom:0}}>Could not load: {loadErr}</p>}
        <button onClick={()=>{setShow(!show);setEditing(null);setForm({name:"",description:""}); }}
          style={{background:C.g100,border:"none",borderRadius:8,padding:"6px 12px",cursor:"pointer",color:C.g700,fontWeight:700,fontSize:12}}>
          {show&&!editing?"Cancel":"+ Add Brand"}
        </button>
      </div>
      {brands.map(b=>(
        <div key={b.id} style={{background:C.g50,borderRadius:12,padding:"10px 14px",marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <p style={{color:C.g800,fontWeight:700}}>{b.name}</p>
            {b.description&&<p style={{color:C.gr500,fontSize:12}}>{b.description}</p>}
          </div>
          <div style={{display:"flex",gap:6}}>
            <button onClick={()=>{setEditing(b.id);setForm({name:b.name,description:b.description||""});setShow(true);}}
              style={{background:C.card,border:`1px solid ${C.g300}`,borderRadius:8,padding:"4px 10px",cursor:"pointer",fontSize:12}}>✏️</button>
            <button onClick={async()=>{try{await PATCH("/api/brands/"+b.id,{is_active:false});notify("Deleted");load();}catch(e){notify(e.message,"error");}}}
              style={{background:C.card,border:"1px solid #b91c1c",borderRadius:8,padding:"4px 10px",cursor:"pointer",color:C.red,fontSize:12}}>🗑</button>
          </div>
        </div>
      ))}
      {show&&(
        <div style={{background:C.g50,borderRadius:14,padding:14,marginTop:8}}>
          <label style={S.label}>{editing?"Edit":"New"} Brand</label>
          <input style={S.input} placeholder="Brand name" value={form.name} onChange={e=>f("name",e.target.value)}/>
          <input style={S.input} placeholder="Description (optional)" value={form.description} onChange={e=>f("description",e.target.value)}/>
          <button style={S.btn} onClick={save}>Save brand</button>
        </div>
      )}
    </div>
  );
}

// ── KPI TEMPLATE MANAGER ──────────────────────────────────────
function KPITemplateManager({notify, activeOrgId}) {
  const [kpis, setKpis] = useState([]);
  const [brands, setBrands] = useState([]);
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name:"", category:"Sales", data_type:"number", frequency:"daily",
    due_day:"", target_value:"", weightage:"", late_penalty:"10",
    description:"", brand_id:""
  });
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));

  const CATEGORIES = ["Sales","Orders","Ratings","Customer","Operations","Finance","Waste","Growth","Tasks"];
  const DAYS = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];

  const load=()=>{
    Promise.all([
      GET("/api/kpi-templates",{org_id:activeOrgId}),
      GET("/api/brands",{org_id:activeOrgId}),
    ]).then(([k,b])=>{setKpis(k||[]);setBrands(b||[]);}).catch(()=>{});
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId]);

  const totalWeight = kpis.reduce((s,k)=>s+Number(k.weightage||0),0);

  const save=async()=>{
    if(!form.name||!form.target_value||!form.weightage){notify("Name, target and weightage required","error");return;}
    if(Number(form.weightage)<=0){notify("Weightage must be greater than 0","error");return;}
    try{
      if(editing) await PATCH("/api/kpi-templates/"+editing,{...form,target_value:Number(form.target_value),weightage:Number(form.weightage),late_penalty:Number(form.late_penalty)});
      else await POST("/api/kpi-templates",{...form,org_id:activeOrgId,target_value:Number(form.target_value),weightage:Number(form.weightage),late_penalty:Number(form.late_penalty)});
      notify("KPI saved ✓"); setShow(false); setEditing(null);
      setForm({name:"",category:"Sales",data_type:"number",frequency:"daily",due_day:"",target_value:"",weightage:"",late_penalty:"10",description:"",brand_id:""});
      load();
    }catch(e){notify(e.message,"error");}
  };

  const grouped = kpis.reduce((a,k)=>{(a[k.category]=a[k.category]||[]).push(k);return a;},{});

  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div>
          <h2 style={{color:C.g800,fontSize:22,fontWeight:700}}>KPI Templates</h2>
          <p style={{color:totalWeight>=100?C.g600:C.amber,fontSize:13,fontWeight:700}}>
            Total weightage: {totalWeight.toFixed(1)}% {totalWeight>=100?"✅":"(must reach 100%)"}
          </p>
        </div>
        <button onClick={()=>{setShow(!show);setEditing(null);}}
          style={{...S.btn,width:"auto",padding:"8px 14px",fontSize:13}}>+ Add KPI</button>
      </div>

      {/* KPI list grouped by category */}
      {Object.entries(grouped).map(([cat, items])=>(
        <div key={cat} style={{marginBottom:16}}>
          <p style={{color:C.g700,fontWeight:700,fontSize:13,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>{cat}</p>
          {items.map(k=>(
            <div key={k.id} style={{background:C.card,borderRadius:14,padding:"12px 16px",marginBottom:8,boxShadow:`0 2px 6px rgba(15,23,42,.10)`,borderLeft:`3px solid ${C.g500}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:4}}>
                    <p style={{color:C.g800,fontWeight:700}}>{k.name}</p>
                    {k.brand_name&&<span style={{background:C.g100,color:C.g600,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>{k.brand_name}</span>}
                    <span style={{background:"rgba(59,130,246,.14)",color:"#1d4ed8",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>{k.frequency}</span>
                    {k.due_day&&<span style={{background:"rgba(245,158,11,.14)",color:"#b45309",fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>{k.due_day}</span>}
                  </div>
                  <p style={{color:C.gr500,fontSize:12}}>Target: {k.target_value} · Weight: {k.weightage}% · Late penalty: -{k.late_penalty}%</p>
                </div>
                <div style={{display:"flex",gap:6}}>
                  <button onClick={()=>{setEditing(k.id);setForm({name:k.name,category:k.category,data_type:k.data_type,frequency:k.frequency,due_day:k.due_day||"",target_value:String(k.target_value),weightage:String(k.weightage),late_penalty:String(k.late_penalty),description:k.description||"",brand_id:k.brand_id||""});setShow(true);}}
                    style={{background:C.card,border:`1px solid ${C.g300}`,borderRadius:8,padding:"4px 10px",cursor:"pointer",fontSize:12}}>✏️</button>
                  <button onClick={async()=>{try{await DEL("/api/kpi-templates/"+k.id);notify("Deleted");load();}catch(e){notify(e.message,"error");}}}
                    style={{background:C.card,border:"1px solid #b91c1c",borderRadius:8,padding:"4px 10px",cursor:"pointer",color:C.red,fontSize:12}}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}

      {kpis.length===0&&<Empty icon="📊" msg="No KPIs created yet"/>}

      {/* Add/Edit form */}
      {show&&(
        <div style={{background:C.g50,borderRadius:16,padding:20,marginTop:16,border:`1px solid ${C.g200}`}}>
          <p style={{color:C.g800,fontWeight:700,fontSize:15,marginBottom:14}}>{editing?"Edit KPI":"New KPI"}</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div style={{gridColumn:"1/-1"}}>
              <label style={S.label}>KPI Name</label>
              <input style={S.input} placeholder="e.g. Google Rating, Daily Sales" value={form.name} onChange={e=>f("name",e.target.value)}/>
            </div>
            <div>
              <label style={S.label}>Category</label>
              <select style={S.select} value={form.category} onChange={e=>f("category",e.target.value)}>
                {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={S.label}>Brand (optional)</label>
              <select style={S.select} value={form.brand_id} onChange={e=>f("brand_id",e.target.value)}>
                <option value="">All brands</option>
                {brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label style={S.label}>Data type</label>
              <select style={S.select} value={form.data_type} onChange={e=>f("data_type",e.target.value)}>
                <option value="number">Number</option>
                <option value="percentage">Percentage (%)</option>
                <option value="currency">Currency (₹)</option>
                <option value="rating">Rating (1-5)</option>
              </select>
            </div>
            <div>
              <label style={S.label}>Frequency</label>
              <select style={S.select} value={form.frequency} onChange={e=>f("frequency",e.target.value)}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            {form.frequency==="weekly"&&(
              <div>
                <label style={S.label}>Due day</label>
                <select style={S.select} value={form.due_day} onChange={e=>f("due_day",e.target.value)}>
                  <option value="">Select day</option>
                  {DAYS.map(d=><option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>)}
                </select>
              </div>
            )}
            {form.frequency==="monthly"&&(
              <div>
                <label style={S.label}>Due date (day of month)</label>
                <input style={S.input} type="number" min="1" max="28" placeholder="e.g. 5" value={form.due_day} onChange={e=>f("due_day",e.target.value)}/>
              </div>
            )}
            <div>
              <label style={S.label}>Target value</label>
              <input style={S.input} type="number" placeholder="e.g. 4.5 for rating, 50000 for sales" value={form.target_value} onChange={e=>f("target_value",e.target.value)}/>
            </div>
            <div>
              <label style={S.label}>Weightage (%)</label>
              <input style={S.input} type="number" min="0" max="100" placeholder={`Available: ${(100-totalWeight+(editing?Number(kpis.find(k=>k.id===editing)?.weightage||0):0)).toFixed(1)}%`} value={form.weightage} onChange={e=>f("weightage",e.target.value)}/>
            </div>
            <div>
              <label style={S.label}>Late penalty (%)</label>
              <input style={S.input} type="number" min="0" max="100" value={form.late_penalty} onChange={e=>f("late_penalty",e.target.value)}/>
            </div>
            <div style={{gridColumn:"1/-1"}}>
              <label style={S.label}>Description (optional)</label>
              <input style={S.input} placeholder="How to measure this KPI" value={form.description} onChange={e=>f("description",e.target.value)}/>
            </div>
          </div>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            <button style={{...S.btn,flex:1}} onClick={save}>Save KPI</button>
            <button onClick={()=>{setShow(false);setEditing(null);}} style={{...S.outline,flex:1}}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── KPI DAILY ENTRY (Branch Admin) ────────────────────────────
function KPIDailyEntry({user, notify}) {
  const [dueKPIs, setDueKPIs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState({});
  const [notes, setNotes] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [selDate, setSelDate] = useState(today());

  const load=async()=>{
    setLoading(true);
    try{
      const data = await GET("/api/kpi-entries/due-today");
      setDueKPIs(data||[]);
    }catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);

  const submit=async(kpi)=>{
    const val = values[kpi.id];
    if(!val&&val!==0){notify("Enter a value","error");return;}
    setSubmitting(s=>({...s,[kpi.id]:true}));
    try{
      await POST("/api/kpi-entries",{kpi_id:kpi.id,value:Number(val),notes:notes[kpi.id]||"",due_date:selDate});
      notify(`${kpi.name} submitted ✓`);
      load();
    }catch(e){notify(e.message,"error");}
    finally{setSubmitting(s=>({...s,[kpi.id]:false}));}
  };

  const TYPE_SUFFIX = {number:"",percentage:"%",currency:"₹",rating:"/5"};
  const pending = dueKPIs.filter(k=>!k.entry_id);
  const done = dueKPIs.filter(k=>k.entry_id);
  const isLate = selDate < today();

  if(loading) return <Spinner/>;

  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:4}}>KPI Entry</h2>
      <p style={{color:C.gr500,fontSize:13,marginBottom:12}}>Record today's performance metrics</p>

      <input style={{...S.input,marginBottom:16}} type="date" value={selDate} onChange={e=>setSelDate(e.target.value)} max={today()}/>

      {isLate&&(
        <div style={{background:"rgba(245,158,11,.10)",border:"1px solid #b45309",borderRadius:12,padding:12,marginBottom:16}}>
          <p style={{color:"#b45309",fontWeight:700,fontSize:13}}>⚠ Late submission — penalty will apply to score</p>
        </div>
      )}

      {pending.length===0&&done.length===0&&(
        <div style={{textAlign:"center",padding:"40px 20px"}}>
          <p style={{fontSize:40,marginBottom:12}}>📊</p>
          <p style={{color:C.g600,fontWeight:700}}>No KPIs due today</p>
          <p style={{color:C.gr500,fontSize:13}}>Check back on your next scheduled entry day</p>
        </div>
      )}

      {pending.length>0&&(
        <>
          <p style={{color:C.g700,fontWeight:700,fontSize:14,marginBottom:10}}>Pending ({pending.length})</p>
          {pending.map(kpi=>(
            <div key={kpi.id} style={{background:C.card,borderRadius:16,padding:16,marginBottom:12,boxShadow:`0 2px 8px rgba(15,23,42,.10)`,borderLeft:`4px solid ${C.amber}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                <div>
                  <p style={{color:C.g800,fontWeight:700}}>{kpi.name}</p>
                  <p style={{color:C.gr500,fontSize:12}}>{kpi.category} {kpi.brand_name?`· ${kpi.brand_name}`:""} · Target: {kpi.target_value}{TYPE_SUFFIX[kpi.data_type]}</p>
                </div>
                <span style={{background:"rgba(245,158,11,.14)",color:C.amber,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>Pending</span>
              </div>
              {kpi.description&&<p style={{color:C.gr500,fontSize:12,marginBottom:8}}>ℹ {kpi.description}</p>}
              <div style={{display:"flex",gap:8,marginBottom:8}}>
                <input style={{...S.input,flex:2,marginBottom:0}}
                  type="number" placeholder={`Enter value (target: ${kpi.target_value})`}
                  value={values[kpi.id]||""} onChange={e=>setValues(v=>({...v,[kpi.id]:e.target.value}))}/>
                <span style={{alignSelf:"center",color:C.gr500,fontWeight:700}}>{TYPE_SUFFIX[kpi.data_type]||""}</span>
              </div>
              <input style={{...S.input,marginBottom:8}} placeholder="Notes (optional)" value={notes[kpi.id]||""} onChange={e=>setNotes(n=>({...n,[kpi.id]:e.target.value}))}/>
              <button style={{...S.btn,padding:"10px"}} onClick={()=>submit(kpi)} disabled={submitting[kpi.id]}>
                {submitting[kpi.id]?"Submitting...":"Submit"}
              </button>
            </div>
          ))}
        </>
      )}

      {done.length>0&&(
        <>
          <p style={{color:C.g700,fontWeight:700,fontSize:14,marginBottom:10,marginTop:16}}>Submitted ({done.length})</p>
          {done.map(kpi=>(
            <div key={kpi.id} style={{background:C.card,borderRadius:16,padding:16,marginBottom:10,boxShadow:`0 2px 6px rgba(15,23,42,.10)`,borderLeft:`4px solid ${kpi.status==='approved'?'#15803d':kpi.status==='rejected'?C.red:C.gr300}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <p style={{color:C.g800,fontWeight:700}}>{kpi.name}</p>
                  <p style={{color:C.gr500,fontSize:12}}>Value: {kpi.value}{TYPE_SUFFIX[kpi.data_type]} · Score: {kpi.score?.toFixed(1)}%</p>
                  {kpi.is_late&&<span style={{background:"rgba(245,158,11,.14)",color:C.amber,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>Late submission</span>}
                </div>
                <span style={{background:kpi.status==='approved'?C.g50:kpi.status==='rejected'?"rgba(239,68,68,.14)":"#f1f5f9",color:kpi.status==='approved'?'#15803d':kpi.status==='rejected'?C.red:C.gr500,fontSize:12,padding:"4px 10px",borderRadius:20,fontWeight:700,textTransform:"capitalize"}}>{kpi.status}</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ── KPI REVIEW (Org Admin) ────────────────────────────────────
function KPIReview({notify, activeOrgId}) {
  const [entries, setEntries] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selBranch, setSelBranch] = useState("all");
  const [selWeek, setSelWeek] = useState(()=>{
    const d=new Date(); d.setDate(d.getDate()-d.getDay()+1);
    return d.toISOString().split('T')[0];
  });
  const [loading, setLoading] = useState(true);

  const load=async()=>{
    setLoading(true);
    const weekEnd = new Date(selWeek); weekEnd.setDate(weekEnd.getDate()+6);
    try{
      const [e,b]=await Promise.all([
        GET("/api/kpi-entries",{org_id:activeOrgId,from:selWeek,to:weekEnd.toISOString().split('T')[0],status:"submitted"}),
        GET("/api/branches",{org_id:activeOrgId}),
      ]);
      setEntries(e||[]); setBranches(b||[]);
    }catch(err){notify(err.message,"error");}
    finally{setLoading(false);}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId,selWeek]);

  const approve=async(id)=>{
    try{await PATCH("/api/kpi-entries/"+id,{status:"approved"});notify("Approved ✓");load();}
    catch(e){notify(e.message,"error");}
  };
  const reject=async(id,reason)=>{
    const r=window.prompt("Reason for rejection:");
    if(!r) return;
    try{await PATCH("/api/kpi-entries/"+id,{status:"rejected",rejection_reason:r});notify("Rejected");load();}
    catch(e){notify(e.message,"error");}
  };

  const filtered = selBranch==="all" ? entries : entries.filter(e=>e.branch_id===selBranch);
  const pendingCount = filtered.filter(e=>e.status==="submitted").length;

  if(loading) return <Spinner/>;

  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>KPI Review</h2>
      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <input style={{...S.input,flex:1,marginBottom:0}} type="date" value={selWeek} onChange={e=>setSelWeek(e.target.value)}/>
        <select style={{...S.select,flex:1}} value={selBranch} onChange={e=>setSelBranch(e.target.value)}>
          <option value="all">All branches</option>
          {branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>
      {pendingCount>0&&(
        <div style={{background:"rgba(245,158,11,.14)",borderRadius:12,padding:12,marginBottom:16}}>
          <p style={{color:"#b45309",fontWeight:700}}>{pendingCount} entries pending approval</p>
        </div>
      )}
      {filtered.map(e=>(
        <div key={e.id} style={{background:C.card,borderRadius:16,padding:16,marginBottom:12,boxShadow:`0 2px 8px rgba(15,23,42,.10)`,borderLeft:`4px solid ${e.is_late?C.amber:"#16a34a"}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div>
              <p style={{color:C.g800,fontWeight:700}}>{e.kpi_name}</p>
              <p style={{color:C.gr500,fontSize:12}}>{e.branch_name} · {e.submitted_by_name} · {fmtD(e.due_date)}</p>
              <p style={{color:C.g700,fontSize:14,fontWeight:700,marginTop:4}}>Value: {e.value} · Score: {Number(e.score||0).toFixed(1)}%</p>
              {e.notes&&<p style={{color:C.gr500,fontSize:12}}>"{e.notes}"</p>}
              {e.is_late&&<span style={{background:"rgba(245,158,11,.14)",color:C.amber,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>Late submission</span>}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              <button style={{...S.btn,padding:"6px 12px",fontSize:12,background:C.h6}} onClick={()=>approve(e.id)}>✓ Approve</button>
              <button style={{...S.btn,padding:"6px 12px",fontSize:12,background:C.red}} onClick={()=>reject(e.id)}>✕ Reject</button>
            </div>
          </div>
        </div>
      ))}
      {filtered.length===0&&<Empty icon="📊" msg="No entries to review this week"/>}
    </div>
  );
}

// ── KPI SCORES DASHBOARD ──────────────────────────────────────
function KPIScores({notify, activeOrgId, user}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [selMonth, setSelMonth] = useState(`${now.getFullYear()}-${pad(now.getMonth()+1)}`);

  const load=async()=>{
    setLoading(true);
    const [y,m]=selMonth.split("-").map(Number);
    try{
      const d=await GET("/api/kpi-scores",{org_id:activeOrgId,year:y,month:m});
      setData(d);
    }catch(e){notify(e.message,"error");}
    finally{setLoading(false);}
  };
  useEffect(()=>{if(activeOrgId)load();},[activeOrgId,selMonth]);

  const scoreColor=(s)=>s>=76?"#15803d":s>=51?"#b45309":"#b91c1c";
  const scoreBg=(s)=>s>=76?"rgba(34,197,94,.14)":s>=51?"rgba(245,158,11,.14)":"rgba(239,68,68,.14)";

  if(loading) return <Spinner/>;

  return(
    <div style={{padding:20}}>
      <h2 style={{color:C.g800,fontSize:22,fontWeight:700,marginBottom:16}}>KPI Scores</h2>
      <input style={{...S.input,marginBottom:16}} type="month" value={selMonth} onChange={e=>setSelMonth(e.target.value)}/>

      {data?.branches?.map(branch=>(
        <div key={branch.branch_id} style={{background:C.card,borderRadius:20,padding:20,marginBottom:16,boxShadow:`0 2px 12px rgba(15,23,42,.10)`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <p style={{color:C.g800,fontWeight:700,fontSize:16}}>{branch.branch_name}</p>
            <div style={{background:scoreBg(branch.weighted_score),borderRadius:14,padding:"8px 16px",textAlign:"center"}}>
              <p style={{color:scoreColor(branch.weighted_score),fontWeight:700,fontSize:22}}>{branch.weighted_score.toFixed(1)}%</p>
              <p style={{color:scoreColor(branch.weighted_score),fontSize:12,fontWeight:700}}>
                {branch.weighted_score>=76?"🟢 Good":branch.weighted_score>=51?"🟡 Average":"🔴 Poor"}
              </p>
            </div>
          </div>
          {/* Score bar */}
          <div style={{background:C.g100,borderRadius:8,height:8,marginBottom:14}}>
            <div style={{background:scoreColor(branch.weighted_score),height:8,borderRadius:8,width:`${Math.min(100,branch.weighted_score)}%`,transition:"width .5s"}}/>
          </div>
          {/* KPI breakdown */}
          {branch.kpis.map(k=>(
            <div key={k.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.g50}`}}>
              <div>
                <p style={{color:C.gr700,fontSize:13}}>{k.name}</p>
                <p style={{color:C.gr400,fontSize:12}}>{k.category} · {k.weightage}% weight · {k.entries_count} entries</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{color:scoreColor(k.avg_score),fontWeight:700,fontSize:14}}>{Number(k.avg_score).toFixed(1)}%</p>
                {k.late_count>0&&<p style={{color:C.amber,fontSize:12}}>{k.late_count} late</p>}
              </div>
            </div>
          ))}
        </div>
      ))}
      {(!data?.branches||data.branches.length===0)&&<Empty icon="📊" msg="No KPI data this month"/>}
    </div>
  );
}

// ── TASK MANAGER ──────────────────────────────────────────────
function TaskManager({user, notify, activeOrgId, isAdminView}) {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({title:"",description:"",assigned_to:"",branch_id:"",due_date:"",priority:"medium"});
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));
  const [filter, setFilter] = useState("all");

  const load=async()=>{
    try{
      const params = isAdminView
        ? {org_id:activeOrgId}
        : {assigned_to:user.id,org_id:activeOrgId||user.org_id};
      const [t,e,b]=await Promise.all([
        GET("/api/tasks",params),
        isAdminView?GET("/api/employees",{org_id:activeOrgId}):Promise.resolve([]),
        isAdminView?GET("/api/branches",{org_id:activeOrgId}):Promise.resolve([]),
      ]);
      setTasks(t||[]); setEmployees((e||[]).filter(x=>x.role==="branch_admin"||x.role==="employee")); setBranches(b||[]);
    }catch(e){notify(e.message,"error");}
  };
  useEffect(()=>{if(activeOrgId||user.org_id)load();},[activeOrgId]);

  const save=async()=>{
    if(!form.title){notify("Task title required","error");return;}
    try{
      await POST("/api/tasks",{...form,org_id:activeOrgId||user.org_id});
      notify("Task created ✓"); setShowForm(false);
      setForm({title:"",description:"",assigned_to:"",branch_id:"",due_date:"",priority:"medium"});
      load();
    }catch(e){notify(e.message,"error");}
  };

  const updateStatus=async(id,status)=>{
    try{await PATCH("/api/tasks/"+id,{status});notify("Updated ✓");load();}
    catch(e){notify(e.message,"error");}
  };

  const PRIORITY_STYLE={high:{color:"#b91c1c",bg:"rgba(239,68,68,.14)",label:"High"},medium:{color:"#b45309",bg:"rgba(245,158,11,.14)",label:"Medium"},low:{color:"#15803d",bg:"rgba(34,197,94,.14)",label:"Low"}};
  const STATUS_STYLE={pending:{color:"#475569",label:"Pending"},in_progress:{color:"#1d4ed8",label:"In Progress"},completed:{color:"#15803d",label:"Completed"},overdue:{color:"#b91c1c",label:"Overdue"}};

  const filtered = filter==="all" ? tasks : tasks.filter(t=>t.status===filter);

  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{color:C.g800,fontSize:22,fontWeight:700}}>Tasks</h2>
        {isAdminView&&<button style={{...S.btn,width:"auto",padding:"8px 14px",fontSize:13}} onClick={()=>setShowForm(!showForm)}>+ Assign Task</button>}
      </div>

      {/* Status filter */}
      <div style={{display:"flex",gap:6,marginBottom:16,overflowX:"auto"}}>
        {["all","pending","in_progress","completed","overdue"].map(s=>(
          <button key={s} onClick={()=>setFilter(s)}
            style={{background:filter===s?C.h6:C.g100,border:"none",borderRadius:20,padding:"6px 12px",cursor:"pointer",color:filter===s?C.white:C.gr500,fontWeight:700,fontSize:12,whiteSpace:"nowrap",textTransform:"capitalize"}}>
            {s==="all"?"All":s.replace("_"," ")} ({s==="all"?tasks.length:tasks.filter(t=>t.status===s).length})
          </button>
        ))}
      </div>

      {/* Add task form */}
      {showForm&&isAdminView&&(
        <div style={{background:C.g50,borderRadius:16,padding:16,marginBottom:16,border:`1px solid ${C.g200}`}}>
          <label style={S.label}>Task title</label>
          <input style={S.input} placeholder="Task title" value={form.title} onChange={e=>f("title",e.target.value)}/>
          <label style={S.label}>Description</label>
          <input style={S.input} placeholder="Details" value={form.description} onChange={e=>f("description",e.target.value)}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div>
              <label style={S.label}>Assign to</label>
              <select style={S.select} value={form.assigned_to} onChange={e=>f("assigned_to",e.target.value)}>
                <option value="">Select person</option>
                {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label style={S.label}>Branch</label>
              <select style={S.select} value={form.branch_id} onChange={e=>f("branch_id",e.target.value)}>
                <option value="">Select branch</option>
                {branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label style={S.label}>Due date</label>
              <input style={S.input} type="date" value={form.due_date} onChange={e=>f("due_date",e.target.value)}/>
            </div>
            <div>
              <label style={S.label}>Priority</label>
              <select style={S.select} value={form.priority} onChange={e=>f("priority",e.target.value)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <button style={S.btn} onClick={save}>Create task</button>
        </div>
      )}

      {filtered.map(task=>{
        const ps=PRIORITY_STYLE[task.priority]||PRIORITY_STYLE.medium;
        const ss=STATUS_STYLE[task.status]||STATUS_STYLE.pending;
        const isOverdue=task.status!=="completed"&&task.due_date&&task.due_date<today();
        return(
          <div key={task.id} style={{background:C.card,borderRadius:16,padding:16,marginBottom:12,boxShadow:`0 2px 8px rgba(15,23,42,.10)`,borderLeft:`4px solid ${isOverdue?C.red:ps.color}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",marginBottom:4}}>
                  <p style={{color:C.g800,fontWeight:700}}>{task.title}</p>
                  <span style={{background:ps.bg,color:ps.color,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>{ps.label}</span>
                  {isOverdue&&<span style={{background:"rgba(239,68,68,.14)",color:C.red,fontSize:12,padding:"2px 8px",borderRadius:20,fontWeight:700}}>Overdue</span>}
                </div>
                {task.description&&<p style={{color:C.gr500,fontSize:13}}>{task.description}</p>}
                <p style={{color:C.gr500,fontSize:12,marginTop:4}}>
                  {task.assigned_to_name&&`👤 ${task.assigned_to_name}`}
                  {task.branch_name&&` · 📍 ${task.branch_name}`}
                  {task.due_date&&` · 📅 ${fmtD(task.due_date)}`}
                </p>
              </div>
              <span style={{color:ss.color,fontSize:12,fontWeight:700,textTransform:"capitalize",whiteSpace:"nowrap"}}>{ss.label}</span>
            </div>
            {/* Action buttons */}
            {task.status!=="completed"&&(
              <div style={{display:"flex",gap:6,marginTop:8}}>
                {task.status==="pending"&&<button style={{...S.outline,flex:1,padding:"8px",fontSize:12}} onClick={()=>updateStatus(task.id,"in_progress")}>▶ Start</button>}
                {(task.status==="pending"||task.status==="in_progress")&&<button style={{...S.btn,flex:1,padding:"8px",fontSize:12,background:C.h6}} onClick={()=>updateStatus(task.id,"completed")}>✓ Complete</button>}
                {isAdminView&&<button style={{...S.outline,padding:"8px 12px",fontSize:12,borderColor:C.red,color:C.red}} onClick={async()=>{try{await DEL("/api/tasks/"+task.id);notify("Deleted");load();}catch(e){notify(e.message,"error");}}}>🗑</button>}
              </div>
            )}
            {task.status==="completed"&&task.completed_at&&(
              <p style={{color:C.g600,fontSize:12,marginTop:6}}>✅ Completed {new Date(task.completed_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</p>
            )}
          </div>
        );
      })}
      {filtered.length===0&&<Empty icon="✅" msg="No tasks in this category"/>}
    </div>
  );
}


// ── STYLES ─────────────────────────────────────────────────────────────────
const S = {
  label: {color:C.gr700,fontSize:13,fontWeight:600,marginBottom:6,display:"block"},
  input: {background:C.g50,border:`1.5px solid ${C.g300}`,borderRadius:12,color:C.gr900,padding:"12px 14px",fontSize:14,outline:"none",width:"100%",marginBottom:10,minHeight:46,colorScheme:"light"},
  select: {background:C.g50,border:`1.5px solid ${C.g300}`,borderRadius:12,color:C.gr900,padding:"12px 14px",fontSize:14,outline:"none",width:"100%",marginBottom:10,minHeight:46,colorScheme:"light"},
  btn: {background:"#4338ca",border:"none",borderRadius:14,color:"#ffffff",padding:"14px 20px",fontSize:15,fontWeight:700,cursor:"pointer",width:"100%",marginTop:4,minHeight:48,boxShadow:"0 6px 18px rgba(67,56,202,.32)",letterSpacing:0.2},
  outline: {background:"transparent",border:`1.5px solid ${C.g300}`,borderRadius:14,color:C.g700,padding:"10px 16px",fontSize:13,fontWeight:700,cursor:"pointer",minHeight:44},
  iconBtn: {background:C.g100,border:`1px solid ${C.g200}`,borderRadius:10,width:40,height:40,cursor:"pointer",color:C.g700,fontSize:16,display:"flex",alignItems:"center",justifyContent:"center"},
};
