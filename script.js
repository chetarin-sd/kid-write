const templates = {
    'thai-alpha': { type: 'char', data: 'ก ข ฃ ค ฅ ฆ ง จ ฉ ช ซ ฌ ญ ฎ ฏ ฐ ฑ ฒ ณ ด ต ถ ท ธ น บ ป ผ ฝ พ ฟ ภ ม ย ร ล ว ศ ษ ส ห ฬ อ ฮ'.split(' ') },
    'eng-alpha': { type: 'char', data: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z a b c d e f g h i j k l m n o p q r s t u v w x y z'.split(' ') },
    'num-thai': { type: 'char', data: '๑ ๒ ๓ ๔ ๕ ๖ ๗ ๘ ๙ ๐'.split(' ') },
    'num-arabic': { type: 'char', data: '1 2 3 4 5 6 7 8 9 0'.split(' ') },
    'days': { type: 'word', data: ['วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์', 'วันอาทิตย์'] },
    'months': { type: 'word', data: ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'] },
    'custom': { type: 'word', data: [] }
};

const dom = {
    templateSelect: document.getElementById('template-select'),
    customInputGroup: document.getElementById('custom-text-group'),
    customInput: document.getElementById('custom-input'),
    modeSelect: document.getElementById('mode-select'),
    linesToggle: document.getElementById('lines-toggle'),
    fontSize: document.getElementById('font-size'),
    fontSizeVal: document.getElementById('font-size-val'),
    pageContent: document.getElementById('page-content'),
    printBtn: document.getElementById('print-btn')
};

function renderPage() {
    const templateKey = dom.templateSelect.value;
    const isCustom = templateKey === 'custom';
    const mode = dom.modeSelect.value; // 'full' or 'copy'
    const showLines = dom.linesToggle.checked;
    const fontSize = parseInt(dom.fontSize.value, 10);
    
    // Toggle custom input visibility
    dom.customInputGroup.style.display = isCustom ? 'flex' : 'none';
    dom.fontSizeVal.textContent = fontSize;

    let items = [];
    let itemType = 'word';

    if (isCustom) {
        const text = dom.customInput.value.trim() || 'เด็กดี รักเรียน';
        items = [text];
    } else {
        items = templates[templateKey].data;
        itemType = templates[templateKey].type;
    }

    dom.pageContent.innerHTML = '';
    
    let rowsToRender = [];

    // If mode is 'copy' and it's a character set, treat each char as a word to put one per line
    let effectiveItemType = itemType;
    if (itemType === 'char' && mode === 'copy') {
        effectiveItemType = 'word';
    }

    if (effectiveItemType === 'char') {
        // Group characters into lines.
        // Calculate roughly how many fit based on font size (assuming A4 width is ~800px usable)
        const charsPerLine = Math.max(3, Math.floor(700 / (fontSize * 1.2)));
        let currentRow = [];
        for (let i = 0; i < items.length; i++) {
            currentRow.push(items[i]);
            if (currentRow.length >= charsPerLine || i === items.length - 1) {
                rowsToRender.push([...currentRow]);
                currentRow = [];
            }
        }
    } else { // type === 'word'
        if (isCustom) {
            // Repeat custom name on multiple lines to fill a page (e.g. up to 20 lines, but loop will break if page is full)
            for (let i = 0; i < 20; i++) {
                rowsToRender.push([items[0]]);
            }
        } else {
            // Days, Months, or single chars in 'copy' mode: Just one item per row
            items.forEach(word => {
                rowsToRender.push([word]);
            });
        }
    }

    // A4 usable height is roughly 880-900px on screen, let's limit safely
    const maxAllowedHeight = 880;

    // Now render the rows
    for (let rowIndex = 0; rowIndex < rowsToRender.length; rowIndex++) {
        const rowItems = rowsToRender[rowIndex];
        const lineDiv = document.createElement('div');
        lineDiv.className = `writing-line ${showLines ? 'show-guides' : ''}`;
        lineDiv.style.fontSize = `${fontSize}px`;

        if (effectiveItemType === 'word') {
            const word = rowItems[0];
            // Calculate how many times the word can repeat on a line
            // Very rough estimation: line width / (chars * fontSize * 0.6)
            let maxRepeats = Math.floor(700 / (word.length * fontSize * 0.6));
            if (maxRepeats < 1) maxRepeats = 1;
            
            // In 'copy' mode, we only render it once (as outline)
            let repeats = mode === 'full' ? Math.min(maxRepeats, 6) : 1;

            for (let i = 0; i < repeats; i++) {
                const span = document.createElement('span');
                span.className = 'writing-item';
                span.textContent = word;
                lineDiv.appendChild(span);
            }
            
            // If we are in 'copy' mode, we want the rest of the line to be empty guides
            // Flexbox already stretches the lineDiv width to 100%, so the empty space will have the border guides!
        } else {
            // Char mode (full mode): space them out across the line.
            lineDiv.style.justifyContent = 'space-between';
            rowItems.forEach((char) => {
                const span = document.createElement('span');
                span.className = 'writing-item';
                span.textContent = char;
                lineDiv.appendChild(span);
            });
        }

        dom.pageContent.appendChild(lineDiv);
        
        // Stop if adding this line exceeds the paper height
        if (dom.pageContent.offsetHeight > maxAllowedHeight) {
            dom.pageContent.removeChild(lineDiv);
            break;
        }
    }
}

// Event Listeners
dom.templateSelect.addEventListener('change', renderPage);
dom.customInput.addEventListener('input', renderPage);
dom.modeSelect.addEventListener('change', renderPage);
dom.linesToggle.addEventListener('change', renderPage);
dom.fontSize.addEventListener('input', renderPage);

dom.printBtn.addEventListener('click', () => {
    window.print();
});

// Initial render
renderPage();
