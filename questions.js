/* questions.js - כולל כפתור יציאה ושמירה */

// ==========================================
// 1. מערכת סאונד (ללא קבצים חיצוניים)
// ==========================================
const SoundMgr = {
    play: function(type) {
        // יצירת הקשר אודיו רק לאחר אינטראקציה של המשתמש (כדי לעקוף חסימות דפדפן)
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return; 
        
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'correct') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(500, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
        } else if (type === 'wrong') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        } else if (type === 'click') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
            osc.start();
            osc.stop(ctx.currentTime + 0.05);
        }
    }
};

// ==========================================
// 2. פונקציות ציור וגרפיקה
// ==========================================
function drawSplitCircle(n1, n2, n3, missingPart) {
    let t1 = missingPart === 'top-left' ? '?' : n1;
    let t2 = missingPart === 'top-right' ? '?' : n2;
    let b = missingPart === 'bottom' ? '?' : n3;
    return `<svg width="70" height="70" viewBox="0 0 100 100" style="background:white; border-radius:50%; border:2px solid #333; display:inline-block; vertical-align:middle;">
        <line x1="0" y1="50" x2="100" y2="50" stroke="#333" stroke-width="2"/>
        <line x1="50" y1="0" x2="50" y2="50" stroke="#333" stroke-width="2"/>
        <text x="25" y="35" text-anchor="middle" font-size="24" font-weight="bold">${t1}</text>
        <text x="75" y="35" text-anchor="middle" font-size="24" font-weight="bold">${t2}</text>
        <text x="50" y="85" text-anchor="middle" font-size="24" font-weight="bold">${b}</text>
    </svg>`;
}

function drawShapeEq(shape, res) {
    const s = {
        'star': '<polygon points="15,15 22,0 30,15 45,15 33,30 37,45 22,37 7,45 11,30 0,15" fill="#FFD700" stroke="black"/>',
        'moon': '<path d="M25 5 A20 20 0 1 1 25 45 A15 15 0 1 0 25 5 Z" fill="#C0C0C0" stroke="black"/>',
        'rect': '<rect x="10" y="10" width="30" height="30" fill="#4facfe" stroke="black"/>',
        'heart': '<path d="M25 45 C5 25 5 10 15 10 S25 20 25 20 S30 10 40 10 S45 25 25 45 Z" fill="#ff5e62" stroke="none"/>'
    };
    const icon = `<svg width="40" height="40" viewBox="0 0 50 50" style="vertical-align:middle; display:inline-block;">${s[shape]}</svg>`;
    return `<div style="font-size:1.4rem; font-weight:bold; display:flex; align-items:center; gap:8px; justify-content:center; direction:ltr;">
        ${icon} + ${icon} = ${res}
    </div>
    <div style="text-align:center; margin-top:5px; font-size:1rem;">כַּמָּה שָׁוָוה ${icon}?</div>`;
}

const VisualEngine = {
    generateShape: function(type, color, fill = true, rotate = 0, scale = 1) {
        let content = '';
        const stroke = fill ? 'none' : color;
        const fillCol = fill ? color : 'none';
        const w = fill ? 0 : 4;
        switch(type) {
            case 'circle': content = `<circle cx="50" cy="50" r="${40 * scale}" stroke="${stroke}" stroke-width="${w}" fill="${fillCol}" />`; break;
            case 'rect': { const s = 70 * scale; const o = (100 - s) / 2; content = `<rect x="${o}" y="${o}" width="${s}" height="${s}" stroke="${stroke}" stroke-width="${w}" fill="${fillCol}" />`; break; }
            case 'triangle': content = `<polygon points="50,15 90,85 10,85" stroke="${stroke}" stroke-width="${w}" fill="${fillCol}" />`; break;
            case 'arrow': content = `<path d="M50,10 L90,50 L70,50 L70,90 L30,90 L30,50 L10,50 Z" stroke="${stroke}" stroke-width="${w}" fill="${fillCol}" />`; break;
            case 'diamond': content = `<polygon points="50,10 90,50 50,90 10,50" stroke="${stroke}" stroke-width="${w}" fill="${fillCol}" />`; break;
            case 'hexagon': content = `<polygon points="50,10 85,30 85,70 50,90 15,70 15,30" stroke="${stroke}" stroke-width="${w}" fill="${fillCol}" />`; break;
        }
        return `<svg width="60" height="60" viewBox="0 0 100 100" style="display:inline-block; margin:4px; transform: rotate(${rotate}deg);">
                    ${content}
                </svg>`;
    },
    generateComposite: function(outerType, outerColor, innerType, innerColor) {
        const render = (t, c, f, s) => {
            const fc = f ? c : 'none'; const st = f ? 'none' : c;
            let d = '';
            if (t === 'circle') d = `<circle cx="50" cy="50" r="40" />`;
            if (t === 'rect') d = `<rect x="15" y="15" width="70" height="70" />`;
            if (t === 'diamond') d = `<polygon points="50,10 90,50 50,90 10,50" />`;
            return `<g transform="scale(${s}) translate(${50*(1-s)/s},${50*(1-s)/s})" fill="${fc}" stroke="${st}" stroke-width="${f?0:5}">${d}</g>`;
        };
        return `<svg width="60" height="60" viewBox="0 0 100 100" style="display:inline-block; margin:4px; background:#fff; border:1px solid #ddd; border-radius:8px;">
            ${render(outerType, outerColor, false, 1)}${render(innerType, innerColor, true, 0.5)}
        </svg>`;
    }
};

// ==========================================
// 3. מאגרי שאלות (Visual, Text, Math)
// ==========================================
const VISUAL_POOL =


 [

    { t: 'צורות', q: 'מָה הַצּוּרָה הַבָּאָה?', visualData: [VisualEngine.generateShape('arrow', '#9b59b6', true, 0), VisualEngine.generateShape('arrow', '#9b59b6', true, 90), VisualEngine.generateShape('arrow', '#9b59b6', true, 180)], aVisual: [VisualEngine.generateShape('arrow', '#9b59b6', true, 270), VisualEngine.generateShape('arrow', '#9b59b6', true, 0), VisualEngine.generateShape('arrow', 'red', true, 270), VisualEngine.generateShape('circle', '#9b59b6', true)], c: 0 },
    { t: 'צורות', q: 'הַשְׁלֵם אֶת הַסִּדְרָה:', visualData: [VisualEngine.generateShape('circle', '#e74c3c', true), VisualEngine.generateShape('circle', '#3498db', true), VisualEngine.generateShape('circle', '#2ecc71', true), VisualEngine.generateShape('circle', '#e74c3c', true)], aVisual: [VisualEngine.generateShape('circle', '#3498db', true), VisualEngine.generateShape('circle', '#2ecc71', true), VisualEngine.generateShape('rect', '#3498db', true), VisualEngine.generateShape('circle', '#e74c3c', true)], c: 0 },
    { t: 'צורות', q: 'מָה הַצּוּרָה הַבָּאָה?', visualData: [VisualEngine.generateShape('triangle', '#9b59b6', true), VisualEngine.generateShape('rect', '#9b59b6', true), VisualEngine.generateShape('triangle', '#9b59b6', true)], aVisual: [VisualEngine.generateShape('rect', '#9b59b6', true), VisualEngine.generateShape('triangle', '#9b59b6', true), VisualEngine.generateShape('circle', '#9b59b6', true), VisualEngine.generateShape('diamond', '#9b59b6', true)], c: 0 },
    { t: 'צורות', q: 'הַשְׁלֵם אֶת הַסִּדְרָה:', visualData: [VisualEngine.generateShape('diamond', '#1abc9c', true), VisualEngine.generateShape('rect', '#1abc9c', true), VisualEngine.generateShape('diamond', '#1abc9c', true)], aVisual: [VisualEngine.generateShape('rect', '#1abc9c', true), VisualEngine.generateShape('diamond', '#1abc9c', true), VisualEngine.generateShape('circle', '#1abc9c', true), VisualEngine.generateShape('hexagon', '#1abc9c', true)], c: 0 },
    { t: 'צורות', q: 'הַשְׁלֵם (סיבוב):', visualData: [VisualEngine.generateShape('triangle', '#e67e22', true, 0), VisualEngine.generateShape('triangle', '#e67e22', true, 45), VisualEngine.generateShape('triangle', '#e67e22', true, 90)], aVisual: [VisualEngine.generateShape('triangle', '#e67e22', true, 135), VisualEngine.generateShape('triangle', '#e67e22', true, 0), VisualEngine.generateShape('rect', '#e67e22', true, 0), VisualEngine.generateShape('triangle', '#e67e22', true, 180)], c: 0 },
    { t: 'צורות', q: 'מָה יוֹצֵא דּוֹפֶן?', aVisual: [VisualEngine.generateShape('triangle', '#e67e22', true), VisualEngine.generateShape('triangle', '#e67e22', true, 90), VisualEngine.generateShape('rect', '#e67e22', true), VisualEngine.generateShape('triangle', '#e67e22', true, 180)], c: 2 },
    { t: 'צורות', q: 'אֵיזוֹ צוּרָה שׁוֹנָה?', aVisual: [VisualEngine.generateComposite('rect', 'blue', 'circle', 'red'), VisualEngine.generateComposite('rect', 'blue', 'circle', 'red'), VisualEngine.generateComposite('rect', 'blue', 'rect', 'red'), VisualEngine.generateComposite('rect', 'blue', 'circle', 'red')], c: 2 },
    { t: 'צורות', q: 'מָה יוֹצֵא דּוֹפֶן?', aVisual: [VisualEngine.generateShape('circle', 'black', true), VisualEngine.generateShape('rect', 'black', true), VisualEngine.generateShape('triangle', 'black', false), VisualEngine.generateShape('diamond', 'black', true)], c: 2 },
    { t: 'צורות', q: 'מָה יוֹצֵא דּוֹפֶן?', aVisual: [VisualEngine.generateShape('hexagon', 'green', true), VisualEngine.generateShape('hexagon', 'green', true, 90), VisualEngine.generateShape('circle', 'green', true), VisualEngine.generateShape('hexagon', 'green', true, 45)], c: 2 },
    { t: 'כמותי', q: 'מָה הַמִּסְפָּר הֶחָסֵר לְמַטָּה?', html: `<div style="display:flex; gap:10px; justify-content:center;">${drawSplitCircle(4,5,9,'')} ${drawSplitCircle(8,3,11,'')} ${drawSplitCircle(6,7,'?','bottom')}</div>`, a: ['13', '12', '15', '14'], c: 0 },
    { t: 'כמותי', q: 'מָה הַמִּסְפָּר הֶחָסֵר?', html: `<div style="display:flex; gap:10px; justify-content:center;">${drawSplitCircle(2,3,6,'')} ${drawSplitCircle(4,2,8,'')} ${drawSplitCircle(5,3,'?','bottom')}</div>`, a: ['15', '12', '10', '8'], c: 0, exp: 'לְמַעְלָה כָּפוּל לְמַעְלָה שָׁוֶוה לְמַטָּה.' },
    { t: 'כמותי', q: 'מָה הַמִּסְפָּר הֶחָסֵר?', html: `<div style="display:flex; gap:10px; justify-content:center;">${drawSplitCircle(3,4,8,'')} ${drawSplitCircle(11,3,15,'')} ${drawSplitCircle(9,2,'?','bottom')}</div>`, a: ['12', '11', '13', '10'], c: 0, exp: 'חיבור + 1' },
    { t: 'כמותי', q: 'מָה הַמִּסְפָּר הֶחָסֵר?', html: `<div style="display:flex; gap:10px; justify-content:center;">${drawSplitCircle(10,4,6,'')} ${drawSplitCircle(8,2,6,'')} ${drawSplitCircle(12,5,'?','bottom')}</div>`, a: ['7', '6', '8', '5'], c: 0, exp: 'חיסור' },
    { t: 'כמותי', q: 'חִידָה: מָה עֵרֶךְ הַכּוֹכָב?', html: drawShapeEq('star', 10), a: ['5', '2', '10', '4'], c: 0 },
    { t: 'כמותי', q: 'חִידָה: מָה עֵרֶךְ הַיָּרֵחַ?', html: drawShapeEq('moon', 18), a: ['9', '6', '8', '3'], c: 0 },
    { t: 'כמותי', q: 'חִידָה: מָה עֵרֶךְ הָרִבּוּעַ?', html: drawShapeEq('rect', 40), a: ['20', '10', '15', '25'], c: 0 },
    { t: 'צורות', q: 'הַשְׁלֵם אֶת הַחִבּוּר:', visualData: [VisualEngine.generateShape('circle', '#999', true), '<span style="font-size:30px;line-height:60px;">+</span>', VisualEngine.generateShape('plus', 'black', true)], aVisual: [VisualEngine.generateComposite('circle', '#999', 'plus', 'black'), VisualEngine.generateShape('plus', 'black', true), VisualEngine.generateShape('circle', '#999', true), VisualEngine.generateComposite('rect', '#999', 'plus', 'black')], c: 0 },
    { t: 'צורות', q: 'מָה חָסֵר? (מָלֵא/רֵיק)', visualData: [VisualEngine.generateShape('rect', 'black', false), VisualEngine.generateShape('rect', 'black', true), VisualEngine.generateShape('circle', 'black', false)], aVisual: [VisualEngine.generateShape('circle', 'black', true), VisualEngine.generateShape('circle', 'black', false), VisualEngine.generateShape('rect', 'black', true), VisualEngine.generateShape('triangle', 'black', true)], c: 0 }



];

const TEXT_POOL = [
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"טָמִיר":', a:['גָּבוֹהַ', 'נָמוּךְ', 'מִסְתּוֹרִי', 'עָשִׁיר'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"כַּבִּיר":', a:['עָצוּם', 'קָטָן', 'שָׁבִיר', 'יָקָר'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"צִינָה":', a:['קֹר', 'חֹם', 'שִׂמְחָה', 'רוּחַ'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"עָלוּם":', a:['נִסְתָּר', 'יָדוּעַ', 'מְפֻרְסָם', 'גָּלוּי'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"רָקִיעַ":', a:['שָׁמַיִם', 'אֲדָמָה', 'יָם', 'חוֹל'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"לִסְטִים":', a:['גַּנָּב', 'סוֹפֵר', 'רוֹפֵא', 'נַגָּר'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"סַהַר":', a:['יָרֵחַ', 'שֶׁמֶשׁ', 'כּוֹכָב', 'עָנָן'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"צֹהַר":', a:['חַלּוֹן', 'דֶּלֶת', 'גַּג', 'רִצְפָּה'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"מָרוֹם":', a:['גֹּבַהּ', 'עֹמֶק', 'רֹחַב', 'צַר'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"טֶנֶא":', a:['סַל', 'בַּיִת', 'מַתָּנָה', 'פְּרִי'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"בָּדָד":', a:['לְבַד', 'בְּיַחַד', 'הַרְבֵּה', 'מִשְׁפָּחָה'], c:0 },
    { t:'מילולי', q:'מִילָה נִרְדֶּפֶת לְ"הוֹן":', a:['כֶּסֶף', 'עֹנִי', 'בַּיִת', 'שִׂמְחָה'], c:0 },
    { t:'מילולי', q:'פֵּרוּשׁ "לְסַיֵּעַ":', a:['לַעֲזֹר', 'לְהַפְרִיעַ', 'לָרוּץ', 'לִלְמֹד'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"דָּלִיל":', a:['צָפוּף', 'רָזֶה', 'גָּבוֹהַ', 'חָלָק'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"עָכּוּר":', a:['צָלוּל', 'מְלֻכְלָךְ', 'חָשׁוּךְ', 'רָטוֹב'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"רָעֵב":', a:['שָׂבֵעַ', 'צָמֵא', 'עָיֵף', 'כּוֹעֵס'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"רָחָב":', a:['צַר', 'גָּבוֹהַ', 'שָׁמֵן', 'קָצָר'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"חָכָם":', a:['טִפֵּשׁ', 'גָּאוֹן', 'נֶחְמָד', 'רָשָׁע'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"מָתוֹק":', a:['מַר', 'מָלוּחַ', 'חָמוּץ', 'טָעִים'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"זָרִיז":', a:['אִטִּי', 'מָהִיר', 'חָזָק', 'חַלָּשׁ'], c:0 },
    { t:'מילולי', q:'הַהֶפֶךְ מִ"עָנָק":', a:['גַּמָּד', 'גָּדוֹל', 'חָזָק', 'רָחָב'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: מְלָפְפוֹן, עַגְבָנִיָּה, תַּפּוּחַ, פִּלְפֵּל', a:['תַּפּוּחַ', 'מְלָפְפוֹן', 'עַגְבָנִיָּה', 'פִּלְפֵּל'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: כֶּלֶב, חָתוּל, אֶרְנָב, לִוְיָתָן', a:['לִוְיָתָן', 'כֶּלֶב', 'חָתוּל', 'אֶרְנָב'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: שֻׁלְחָן, כִּסֵּא, אֲרוֹן, מַחְשֵׁב', a:['מַחְשֵׁב', 'שֻׁלְחָן', 'כִּסֵּא', 'אֲרוֹן'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: מָטוֹס, רַכֶּבֶת, צִפּוֹר, מַסּוֹק', a:['צִפּוֹר', 'מָטוֹס', 'רַכֶּבֶת', 'מַסּוֹק'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: אֹדֶם, יָרֹק, צָהֹב, בָּהִיר', a:['בָּהִיר', 'אֹדֶם', 'יָרֹק', 'צָהֹב'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: כַּדּוּרֶגֶל, כַּדּוּרְסַל, טֶנִיס, שְׁחִיָּה', a:['שְׁחִיָּה', 'כַּדּוּרֶגֶל', 'כַּדּוּרְסַל', 'טֶנִיס'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: אוֹטוֹבּוּס, מוֹנִית, אוֹפַנַּיִם, מְכוֹנִית', a:['אוֹפַנַּיִם', 'אוֹטוֹבּוּס', 'מוֹנִית', 'מְכוֹנִית'], c:0 },
    { t:'מילולי', q:'יוֹצֵא דּוֹפֶן: חֲצוֹצְרָה, חָלִיל, גִּיטָרָה, סַקְסוֹפוֹן', a:['גִּיטָרָה', 'חֲצוֹצְרָה', 'חָלִיל', 'סַקְסוֹפוֹן'], c:0 },
    { t:'מילולי', q:'אֹפֶה : לֶחֶם = נַגָּר : ___', a:['שֻׁלְחָן', 'עֵץ', 'מַסּוֹר', 'בַּיִת'], c:0 },
    { t:'מילולי', q:'יָם : סְפִינָה = כְּבִישׁ : ___', a:['מְכוֹנִית', 'מָטוֹס', 'רַכֶּבֶת', 'הוֹלֵךְ רֶגֶל'], c:0 },
    { t:'מילולי', q:'עַיִן : לִרְאוֹת = אֹזֶן : ___', a:['לִשְׁמֹעַ', 'לְדַבֵּר', 'לְהָרִיחַ', 'לָלֶכֶת'], c:0 },
    { t:'מילולי', q:'קַיִץ : חַם = חֹרֶף : ___', a:['קַר', 'גֶּשֶׁם', 'מְעִיל', 'תַּנּוּר'], c:0 },
    { t:'מילולי', q:'סוֹפֵר : סֵפֶר = צַיָּר : ___', a:['תְּמוּנָה', 'צֶבַע', 'מִכְחוֹל', 'מוּזֵאוֹן'], c:0 },
    { t:'מילולי', q:'רוֹפֵא : חוֹלֶה = מוֹרֶה : ___', a:['תַּלְמִיד', 'בֵּית סֵפֶר', 'לוּחַ', 'סֵפֶר'], c:0 },
    { t:'מילולי', q:'חָלָב : לָבָן = דָּם : ___', a:['אָדֹם', 'נוֹזֵל', 'כָּחֹל', 'גּוּף'], c:0 },
    { t:'מילולי', q:'נַעַל : רֶגֶל = כְּפָפָה : ___', a:['יָד', 'אֶצְבַּע', 'צֶמֶר', 'חֹרֶף'], c:0 },
    { t:'מילולי', q:'מְטוֹס : טַיָּס = אוֹטוֹבּוּס : ___', a:['נֶהָג', 'נוֹסֵעַ', 'כַּרְטִיס', 'גַּלְגַּל'], c:0 },
    { t:'מילולי', q:'שָׁעוֹן : זְמַן = מַדְחוֹם : ___', a:['חֹם', 'רוֹפֵא', 'כַּסְפִּית', 'מִשְׁקָל'], c:0 },
    { t:'מילולי', q:'שֶׁקֶר : אֱמֶת = חֹשֶׁךְ : ___', a:['אוֹר', 'לַיְלָה', 'פַּחַד', 'נֵר'], c:0 },
    { t:'מילולי', q:'יָרֹק : דֶּשֶׁא = כָּחֹל : ___', a:['שָׁמַיִם', 'שֶׁמֶשׁ', 'בָּנָנָה', 'תּוּת'], c:0 },
    { t:'מילולי', q:'רַכֶּבֶת : פַּסִּים = מְכוֹנִית : ___', a:['כְּבִישׁ', 'דֶּלֶק', 'הֶגֶה', 'מְהִירוּת'], c:0 },
    { t:'מילולי', q:'שֶׁלֶג : לָבָן = פֶּחָם : ___', a:['שָׁחֹר', 'חַם', 'אֵשׁ', 'לִכְלוּךְ'], c:0 },
    { t:'מילולי', q:'אִישׁ : אֲנָשִׁים = אִשָּׁה : ___', a:['נָשִׁים', 'אִישׁוֹת', 'בָּנוֹת', 'גְּבָרוֹת'], c:0 },
    { t:'מילולי', q:'טַבָּח : מִטְבָּח = מוֹרֶה : ___', a:['בֵּית סֵפֶר', 'לוּחַ', 'תַּלְמִיד', 'גִּיר'], c:0 },
    { t:'מילולי', q:'לִטְרוֹק : דֶּלֶת = לִנְעוֹל : ___', a:['נַעַל', 'בַּיִת', 'מַפְתֵּחַ', 'חַלּוֹן'], c:0 },
    { t:'מילולי', q:'כָּלֶב : נְבִיחָה = חָתוּל : ___', a:['יְלָלָה', 'שְׁאָגָה', 'צִיּוּץ', 'דְּהִירָה'], c:0 },
    { t:'מילולי', q:'פֶּרַח : כַּד = בֶּגֶד : ___', a:['אָרוֹן', 'גּוּף', 'חֲנוּת', 'כְּבִיסָה'], c:0 },
    { t:'מילולי', q:'סוּס : סְיָח = אַרְיֵה : ___', a:['כְּפִיר', 'גּוּר', 'חָתוּל', 'לָבִיא'], c:0 },
    { t:'ידע כללי', q:'בִּירַת יִשְׂרָאֵל הִיא:', a:['יְרוּשָׁלַיִם', 'תֵּל אָבִיב', 'חֵיפָה', 'אֵילַת'], c:0 },
    { t:'ידע כללי', q:'הַחַיָּה הַגְּדוֹלָה בְּיוֹתֵר:', a:['לִוְיָתָן', 'פִּיל', 'גִ\'ירָפָה', 'אַרְיֵה'], c:0 },
    { t:'ידע כללי', q:'כַּמָּה יָמִים בְּשָׁבוּעַ?', a:['7', '5', '6', '12'], c:0 },
    { t:'ידע כללי', q:'מָה צָרִיךְ צֶמַח כְּדֵי לִגְדֹּל?', a:['אוֹר וּמַיִם', 'חֹשֶׁךְ', 'חוֹל בִּלְבַד', 'שֶׁמֶן'], c:0 },
    { t:'ידע כללי', q:'חוֹזֵה הַמְּדִינָה הוּא:', a:['הֶרְצְל', 'בֶּן גּוּרְיוֹן', 'רַבִּין', 'בֵּגִין'], c:0 },
    { t:'ידע כללי', q:'הַשֶּׁמֶשׁ זוֹרַחַת בְּכִוּוּן:', a:['מִזְרָח', 'מַעֲרָב', 'צָפוֹן', 'דָּרוֹם'], c:0 },
    { t:'ידע כללי', q:'הַחֹרֶף מַגִּיעַ אַחֲרֵי הַ___', a:['סְתָיו', 'אָבִיב', 'קַיִץ', 'שַׁבָּת'], c:0 },
    { t:'ידע כללי', q:'בְּרַמְזוֹר אָדוֹם צָרִיךְ:', a:['לַעֲצֹר', 'לִנְסֹעַ', 'לְהָאֵט', 'לִפְנוֹת'], c:0 },
    { t:'ידע כללי', q:'כַּמָּה שָׁעוֹת בִּימָמָה?', a:['24', '12', '48', '60'], c:0 },
    { t:'ידע כללי', q:'מִי הִמְצִיא אֶת הַטֶּלֶפוֹן?', a:['בֵּל', 'וָאן גּוֹךְ', 'אַיְינְשְׁטַיִין', 'פְרַנְקְלִין'], c:0 },
    { t:'ידע כללי', q:'אֵיזוֹ עִיר הִיא בִּירַת צָרְפַת?', a:['פָּרִיז', 'לוֹנְדוֹן', 'רוֹמָא', 'בֶּרְלִין'], c:0 },
    { t:'ידע כללי', q:'מַהוּ הַיּוֹם הַקָּצָר בְּיוֹתֵר בַּשָּׁנָה?', a:['21 בְּדֵצֶמְבֶּר', '21 בְּיוּנִי', '1 בְּיָנוּאַר', '1 בְּסֶפְטֶמְבֶּר'], c:0 },
    { t:'כמותי', q:'בַּכִּתָּה 30 תַּלְמִידִים, 12 בָּנִים. כַּמָּה בָּנוֹת?', a:['18', '12', '20', '10'], c:0 },
    { t:'כמותי', q:'כַּמָּה רַגְלַיִם ל-3 כְּלָבִים וְתַרְנְגֹלֶת?', a:['14', '12', '16', '10'], c:0 },
    { t:'כמותי', q:'בְּבִנְיָן 4 קוֹמוֹת, בְּכָל קוֹמָה 3 דִּירוֹת. סַהַ"כ?', a:['12', '10', '7', '15'], c:0 },
    { t:'כמותי', q:'רַכֶּבֶת יָצְאָה ב-8:00, נָסְעָה שָׁעָתַיִם וָחֵצִי. מָתַי הִגִּיעָה?', a:['10:30', '10:00', '11:00', '09:30'], c:0 },
    { t:'כמותי', q:'חֲצִי מִ-12 הוּא:', a:['6', '3', '4', '2'], c:0 },
    { t:'כמותי', q:'מִסְפָּר דּוּ-סִפְרָתִי שֶׁסְּכוּמוֹ 9 וְגָדוֹל מ-80:', a:['81', '72', '90', '99'], c:0 },
    { t:'כמותי', q:'דָּנִי קָנָה 5 מַסְטִיקִים ב-2 ש"ח כָּל אֶחָד. כַּמָּה שִׁלֵּם?', a:['10', '7', '12', '5'], c:0 },
    { t:'כמותי', q:'3 תְּרֵיסָרִים הֵם:', a:['36', '30', '12', '24'], c:0 },
    { t:'כמותי', q:'חֲצִי שָׁעָה + רֶבַע שָׁעָה = ?', a:['45 דַּקּוֹת', '30 דַּקּוֹת', '40 דַּקּוֹת', '50 דַּקּוֹת'], c:0 },
    { t:'כמותי', q:'אַבָּא חִלֵּק 3 פִּיצוֹת ל-8 מְשֻׁלָּשִׁים כָּל אַחַת. סַהַ"כ?', a:['24', '16', '30', '32'], c:0 },
    { t:'כמותי', q:'יֵשׁ לִי 20 ש"ח. קָנִיתִי ב-5 וב-6. כַּמָּה נִשְׁאַר?', a:['9', '11', '10', '15'], c:0 },
    { t:'כמותי', q:'בְּמִשְׂחָק: סַל=2, עוֹנְשִׁין=1. יוֹאָב קָלַע 3 סַלִים ו-5 עוֹנְשִׁין. כַּמָּה נְקֻדּוֹת?', a:['11', '10', '8', '13'], c:0 },
    { t:'כמותי', q:'רוֹנֵן רָץ כָּל שָׁבוּעַ 5 ק"מ יוֹתֵר. שָׁבוּעַ 1: 6 ק"מ. שָׁבוּעַ 2?', a:['11', '10', '12', '15'], c:0 },
    { t:'כמותי', q:'לְעִידּוֹ 25 זוּגוֹת גַּרְבַּיִים. קֻפְסָה מְכִילָה 6. כַּמָּה קֻפְסָאוֹת מְלֵאוֹת?', a:['4', '5', '3', '6'], c:0 },
    { t:'כמותי', q:'דָּנִי (13) וְאִיתַי (15) מְחַלְּקִים שָׁוֶוה בְּשָׁוֶוה. כַּמָּה כָּל אֶחָד?', a:['14', '13', '15', '28'], c:0 },
    { t:'כמותי', q:'אֵיתָן קָלַע 2. יוֹנָתָן קָלַע פִּי 2. כַּמָּה יוֹנָתָן?', a:['4', '2', '6', '8'], c:0 },
    { t:'כמותי', q:'8X5 ___ 8X6', a:['<', '>', '=', '+'], c:0 },
    { t:'כמותי', q:'30:5 ___ 30:6', a:['>', '<', '=', '-'], c:0 },
    { t:'הגיון', q:'אִם הַיּוֹם שְׁלִישִׁי, שִׁלְשׁוֹם הָיָה:', a:['רִאשׁוֹן', 'שַׁבָּת', 'שֵׁנִי', 'רְבִיעִי'], c:0 },
    { t:'הגיון', q:'דָּנָה > רֹן > גִּיל. לְמִי הֲכִי מְעַט?', a:['גִּיל', 'רֹן', 'דָּנָה', 'לֹא יָדוּעַ'], c:0 },
    { t:'הגיון', q:'כָּל הַצִּפּוֹרִים עָפוֹת. פִּינְגְּוִין הוּא צִפּוֹר. הַאִם הוּא עָף (לוֹגִית)?', a:['כֵּן', 'לֹא', 'אוּלַי', 'רַק בַּחֹרֶף'], c:0 },
    { t:'הגיון', q:'הַכַּדּוּר > הַקֻּבִּיָּה > הַגֻּלָּה. מִי הֲכִי קָטָן?', a:['גֻּלָּה', 'קֻבִּיָּה', 'כַּדּוּר', 'שָׁוִים'], c:0 },
    { t:'הגיון', q:'דָּנִי בֵּין יוֹסִי לְמֹשֶׁה. יוֹסִי בַּצַּד. מִי בָּאֶמְצַע?', a:['דָּנִי', 'יוֹסִי', 'מֹשֶׁה', 'אַף אֶחָד'], c:0 }
];

// ==========================================
// 4. מחולל מתמטיקה
// ==========================================
function generateMath(count) {
    const arr = [];
    for(let i=0; i<count; i++) {
        const r = Math.random();
        if(r < 0.25) { const a=Math.floor(Math.random()*60)+10, b=Math.floor(Math.random()*30)+5; arr.push({t:'כמותי', q:`${a} + ${b} = ?`, a:[String(a+b),String(a+b+2),String(a+b-1),String(a+b+10)], c:0}); }
        else if(r < 0.5) { const a=Math.floor(Math.random()*80)+20, b=Math.floor(Math.random()*19)+1; arr.push({t:'כמותי', q:`${a} - ${b} = ?`, a:[String(a-b),String(a-b+2),String(a-b-10),String(a+b)], c:0}); }
        else if(r < 0.75) { const a=Math.floor(Math.random()*10)+1, b=Math.floor(Math.random()*10)+1; arr.push({t:'כמותי', q:`${a} X ${b} = ?`, a:[String(a*b),String(a*b+2),String(a*b-1),String(a+b)], c:0}); }
        else { const s=Math.floor(Math.random()*20)+1, g=Math.floor(Math.random()*5)+2, n=s+g*3; arr.push({t:'כמותי', q:`הַשְׁלֵם: ${s}, ${s+g}, ${s+g*2}, ___`, a:[String(n),String(n+g),String(n-1),String(n+2)], c:0}); }
    }
    return arr;
}

// ==========================================
// 5. בניית המבחנים
// ==========================================
function generateTest(mode) {
    const finalSet = [];
    if (mode === 'practice') {
        // תרגול: 60 שאלות אקראיות
        const mixed = GameApp.shuffle([...VISUAL_POOL, ...TEXT_POOL]);
        finalSet.push(...mixed.slice(0, 40));
        finalSet.push(...generateMath(20));
    } else {
        // מבחן (1-5): חלוקה קבועה
        const testIdx = (mode - 1);
        // לכל מבחן 40 שאלות בערך
        const vStart = (testIdx * 4) % VISUAL_POOL.length;
        const tStart = (testIdx * 8) % TEXT_POOL.length;
        
        for(let i=0; i<4; i++) finalSet.push(VISUAL_POOL[(vStart+i)%VISUAL_POOL.length]);
        for(let i=0; i<8; i++) finalSet.push(TEXT_POOL[(tStart+i)%TEXT_POOL.length]);
        
        // השלמה ל-25 שאלות (מקוצר לילדים) או יותר
        const needed = 25 - finalSet.length;
        finalSet.push(...generateMath(needed));
    }
    return GameApp.shuffle(finalSet);
}

// ==========================================
// 6. ניהול האפליקציה (LMS)
// ==========================================
const GameApp = {
    users: {},
    currentUser: null,
    queue: [],
    idx: 0,
    score: 0,
    isAdmin: false,

    // טעינת משתמשים בעלייה
    initLoad: function() {
        const stored = localStorage.getItem('gifted_users');
        if(stored) this.users = JSON.parse(stored);
        this.renderUserSelect();
    },

    renderUserSelect: function() {
        const sel = document.getElementById('user-select');
        const area = document.getElementById('existing-user-area');
        sel.innerHTML = '';
        const names = Object.keys(this.users);
        if(names.length > 0) {
            area.style.display = 'block';
            names.forEach(n => {
                const opt = document.createElement('option');
                opt.value = n; opt.innerText = n;
                sel.appendChild(opt);
            });
        }
    },

    createUser: function() {
        const name = document.getElementById('new-username').value.trim();
        if(!name) return alert("אנא כתוב שם");
        if(this.users[name]) return alert("משתמש קיים, בחר מהרשימה");
        
        this.users[name] = { progress: {} };
        this.saveUsers();
        this.login(name);
    },

    loginExisting: function() {
        const name = document.getElementById('user-select').value;
        this.login(name);
    },

    login: function(name) {
        this.currentUser = name;
        document.getElementById('user-display').innerText = name;
        document.getElementById('user-display').style.display = 'block';
        document.getElementById('menu-welcome').innerText = `שלום, ${name}!`;
        this.show('scr-menu');
    },

    logout: function() {
        this.currentUser = null;
        this.show('scr-login');
    },

    saveUsers: function() {
        localStorage.setItem('gifted_users', JSON.stringify(this.users));
    },

    // התחלת משחק/מבחן
    init: function(mode) {
        this.queue = generateTest(mode);
        this.score = 0;
        
        // בדיקת שמירה (האם להמשיך?)
        const saved = this.users[this.currentUser].progress[mode];
        if (saved && confirm(`הפסקת ב- ${mode} בשאלה ${saved.idx+1}. להמשיך משם?`)) {
            this.idx = saved.idx;
            this.score = saved.score;
        } else {
            this.idx = 0;
        }

        document.getElementById('game-mode-title').innerText = (mode==='practice'?'אימון':'מבחן '+mode);
        document.getElementById('game-mode-title').dataset.mode = mode; // לשמירה
        
        this.show('scr-game');
        this.renderQ();
    },

    renderQ: function() {
        SoundMgr.play('click');
        const q = this.queue[this.idx];
        const qContainer = document.getElementById('q-text');
        const ansContainer = document.getElementById('answers-area');
        const fb = document.getElementById('feedback');
        const nextBtn = document.getElementById('btn-next');
        const prevBtn = document.getElementById('btn-prev');

        // איפוס
        fb.style.display='none'; fb.className='feedback';
        qContainer.innerHTML = ''; ansContainer.innerHTML = '';
        nextBtn.style.display = this.isAdmin ? 'block' : 'none'; // מנהל רואה תמיד
        prevBtn.style.visibility = this.idx > 0 ? 'visible' : 'hidden';

        // עדכון סרגל
        const pct = ((this.idx+1) / this.queue.length) * 100;
        document.getElementById('progress-bar').style.width = pct + '%';
        document.getElementById('q-counter').innerText = `${this.idx+1}/${this.queue.length}`;

        // הצגת השאלה
        if (q.html) {
            const d = document.createElement('div'); d.innerHTML=q.html; qContainer.appendChild(d);
        } else if (q.visualData) {
            const v = document.createElement('div');
            v.style.display='flex'; v.style.justifyContent='center'; v.style.gap='10px'; v.style.marginBottom='15px';
            q.visualData.forEach(s => { const w=document.createElement('div'); w.innerHTML=s; v.appendChild(w); });
            v.innerHTML += `<div style="width:60px; height:60px; display:flex; align-items:center; justify-content:center; font-size:40px; color:#ccc;">?</div>`;
            qContainer.appendChild(v);
        }
        
        const txt = document.createElement('div');
        txt.innerHTML = q.q; txt.style.fontWeight='bold';
        qContainer.appendChild(txt);

        // תשובות
        const answers = q.aVisual ? q.aVisual : q.a;
        const isVis = !!q.aVisual;
        ansContainer.className = isVis ? 'visual' : '';
        
        const mixed = this.shuffle(answers.map((v,i)=>({v,i})));

        mixed.forEach(item => {
            const btn = document.createElement('button');
            btn.className = 'ans-btn';
            if(isVis) { btn.innerHTML = item.v; btn.style.padding='5px'; }
            else btn.innerText = item.v;
            
            btn.onclick = () => this.check(item.i, btn);
            ansContainer.appendChild(btn);
        });
    },

    check: function(origIdx, btn) {
        const q = this.queue[this.idx];
        const fb = document.getElementById('feedback');
        const nextBtn = document.getElementById('btn-next');
        
        // נטרול לחיצות כפולות
        document.querySelectorAll('.ans-btn').forEach(b => b.onclick = null);

        if (origIdx === q.c) {
            this.score++;
            SoundMgr.play('correct');
            fb.innerText = "נכון מאוד! " + (q.exp || '');
            fb.className = 'feedback good';
            btn.style.background = '#d4edda'; btn.style.borderColor = '#28a745';
            nextBtn.style.display = 'block'; // אפשר להמשיך
        } else {
            SoundMgr.play('wrong');
            fb.innerText = "טעות. " + (q.exp || '');
            fb.className = 'feedback bad';
            btn.style.background = '#f8d7da'; btn.style.borderColor = '#dc3545';
            
            if(this.isAdmin) {
                nextBtn.style.display = 'block';
            } else {
                fb.innerText += " (נסה שוב!)";
                setTimeout(() => this.renderQ(), 2000); // רענון אחרי 2 שניות
            }
        }
        fb.style.display = 'block';
        this.checkForSave();
    },

    next: function() {
        if(this.idx < this.queue.length-1) {
            this.idx++;
            this.renderQ();
        } else {
            alert("סיימת את המבחן! כל הכבוד!");
            this.users[this.currentUser].progress[document.getElementById('game-mode-title').dataset.mode] = null; // איפוס התקדמות בסיום
            this.saveUsers();
            this.show('scr-menu');
        }
    },

    prev: function() {
        if(this.idx > 0) {
            this.idx--;
            this.renderQ();
        }
    },

    saveAndExit: function() {
        const mode = document.getElementById('game-mode-title').dataset.mode;
        if(this.currentUser && mode) {
            this.users[this.currentUser].progress[mode] = { idx: this.idx, score: this.score };
            this.saveUsers();
        }
        alert("המשחק נשמר! נתראה בקרוב.");
        this.show('scr-menu');
    },

    toggleAdmin: function() {
        if(this.isAdmin) {
            this.isAdmin = false;
            alert("מצב מנהל כבוי");
            document.getElementById('admin-lock').classList.remove('admin-active');
        } else {
            const pass = prompt("הכנס סיסמת מנהל:");
            if(pass === "AAA") {
                this.isAdmin = true;
                alert("מצב מנהל פעיל!");
                document.getElementById('admin-lock').classList.add('admin-active');
                if(document.getElementById('scr-game').classList.contains('active')) {
                    document.getElementById('btn-next').style.display='block';
                }
            }
        }
    },

    checkForSave: function() {
        const mode = document.getElementById('game-mode-title').dataset.mode;
        if(mode) {
            this.users[this.currentUser].progress[mode] = { idx: this.idx, score: this.score };
            this.saveUsers();
        }
    },

    show: function(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
    },

    shuffle: function(arr) {
        return arr.sort(() => Math.random() - 0.5);
    }
};

window.onload = function() {
    GameApp.initLoad();
};