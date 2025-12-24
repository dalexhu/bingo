// 中文词组数据
const chineseWords = [
    '你好', '星期', '很', '姐姐', '爸爸', '妈妈', '哥哥', '它', '个', '再见', 
    '高兴', '妹妹', '没有', '家', '也', '老师', '谢谢', '认识', '弟弟', '你们',
    '和', '谁', '岁', '好', '不', '是', '叫', '几', '什么', '爱', '他', '她', '我们', '的'
];

// 发音功能
function speakChinese(text) {
    if ('speechSynthesis' in window) {
        // 停止之前的发音
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8; // 稍微慢一点，方便学习
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // 尝试使用中文语音
        const voices = window.speechSynthesis.getVoices();
        const chineseVoice = voices.find(voice => 
            voice.lang.includes('zh') || voice.lang.includes('CN')
        );
        if (chineseVoice) {
            utterance.voice = chineseVoice;
        }
        
        window.speechSynthesis.speak(utterance);
    } else {
        console.warn('浏览器不支持语音合成功能');
    }
}

// 初始化语音（某些浏览器需要用户交互后才能获取语音列表）
if ('speechSynthesis' in window) {
    // 加载语音列表
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => {
            // 语音列表已加载
        };
    }
}

// 拼音映射（简化版，用于显示）
const pinyinMap = {
    '你好': 'nǐ hǎo',
    '星期': 'xīng qī',
    '很': 'hěn',
    '姐姐': 'jiě jie',
    '爸爸': 'bà ba',
    '妈妈': 'mā ma',
    '哥哥': 'gē ge',
    '它': 'tā',
    '个': 'gè',
    '再见': 'zài jiàn',
    '高兴': 'gāo xìng',
    '妹妹': 'mèi mei',
    '没有': 'méi yǒu',
    '家': 'jiā',
    '也': 'yě',
    '老师': 'lǎo shī',
    '谢谢': 'xiè xie',
    '认识': 'rèn shi',
    '弟弟': 'dì di',
    '你们': 'nǐ men',
    '和': 'hé',
    '谁': 'shéi',
    '岁': 'suì',
    '好': 'hǎo',
    '不': 'bù',
    '是': 'shì',
    '叫': 'jiào',
    '几': 'jǐ',
    '什么': 'shén me',
    '爱': 'ài',
    '他': 'tā',
    '她': 'tā',
    '我们': 'wǒ men',
    '的': 'de'
};

// 单词分类
const wordCategories = {
    '家庭成员': ['爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹'],
    '问候语': ['你好', '再见', '谢谢'],
    '常用词': ['是', '不', '好', '很', '也', '和', '的', '叫', '什么', '谁', '几', '岁', '没有', '爱', '高兴', '认识', '家', '它', '他', '她', '我们', '你们'],
    '其他': ['老师', '星期']
};

let currentGame = null;
let matchGameState = null;
let memoryGameState = null;
let categoryGameState = null;
let bingoGameState = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 游戏选择按钮事件
    document.querySelectorAll('.game-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const gameType = btn.dataset.game;
            showGame(gameType);
        });
    });
});

function showGame(gameType) {
    // 隐藏所有游戏面板
    document.querySelectorAll('.game-panel').forEach(panel => {
        panel.classList.remove('active');
        panel.classList.add('hidden');
    });

    // 显示选中的游戏
    const gamePanel = document.getElementById(`${gameType}-game`);
    if (gamePanel) {
        gamePanel.classList.remove('hidden');
        gamePanel.classList.add('active');
        currentGame = gameType;
    }
}

// ========== 单词匹配游戏 ==========
function startMatchGame() {
    matchGameState = {
        score: 0,
        correct: 0,
        currentQuestion: null
    };
    updateMatchScore();
    nextMatchQuestion();
}

function speakCurrentQuestion() {
    if (matchGameState && matchGameState.currentQuestion) {
        speakChinese(matchGameState.currentQuestion);
    }
}

function nextMatchQuestion() {
    const questionWord = chineseWords[Math.floor(Math.random() * chineseWords.length)];
    matchGameState.currentQuestion = questionWord;
    
    // 显示拼音
    document.getElementById('match-question').textContent = pinyinMap[questionWord] || questionWord;
    
    // 自动播放发音
    setTimeout(() => {
        speakChinese(questionWord);
    }, 300);
    
    // 生成选项（正确答案 + 3个错误答案）
    const options = [questionWord];
    while (options.length < 4) {
        const randomWord = chineseWords[Math.floor(Math.random() * chineseWords.length)];
        if (!options.includes(randomWord)) {
            options.push(randomWord);
        }
    }
    
    // 打乱选项顺序
    options.sort(() => Math.random() - 0.5);
    
    // 显示选项
    const optionsContainer = document.getElementById('match-options');
    optionsContainer.innerHTML = '';
    options.forEach(word => {
        const btnWrapper = document.createElement('div');
        btnWrapper.className = 'option-wrapper';
        
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = word;
        btn.onclick = () => checkMatchAnswer(word);
        
        const speakBtn = document.createElement('button');
        speakBtn.className = 'option-speak-btn';
        speakBtn.textContent = '🔊';
        speakBtn.title = '点击听发音';
        speakBtn.onclick = (e) => {
            e.stopPropagation();
            speakChinese(word);
        };
        
        btnWrapper.appendChild(btn);
        btnWrapper.appendChild(speakBtn);
        optionsContainer.appendChild(btnWrapper);
    });
    
    document.getElementById('match-feedback').textContent = '';
}

function checkMatchAnswer(selectedWord) {
    const feedback = document.getElementById('match-feedback');
    const buttons = document.querySelectorAll('#match-options .option-btn');
    
    // 禁用所有按钮
    buttons.forEach(btn => {
        btn.style.pointerEvents = 'none';
    });
    
    if (selectedWord === matchGameState.currentQuestion) {
        feedback.textContent = '🎉 太棒了！答对了！';
        feedback.className = 'feedback correct';
        matchGameState.score += 10;
        matchGameState.correct++;
        
        buttons.forEach(btn => {
            if (btn.textContent === selectedWord) {
                btn.classList.add('correct');
            }
        });
    } else {
        feedback.textContent = `❌ 不对哦，正确答案是：${matchGameState.currentQuestion}`;
        feedback.className = 'feedback wrong';
        
        buttons.forEach(btn => {
            if (btn.textContent === matchGameState.currentQuestion) {
                btn.classList.add('correct');
            }
            if (btn.textContent === selectedWord) {
                btn.classList.add('wrong');
            }
        });
    }
    
    updateMatchScore();
    
    // 2秒后下一题
    setTimeout(() => {
        nextMatchQuestion();
    }, 2000);
}

function updateMatchScore() {
    document.getElementById('match-score').textContent = matchGameState?.score || 0;
    document.getElementById('match-correct').textContent = matchGameState?.correct || 0;
}

// ========== 记忆翻牌游戏 ==========
function startMemoryGame() {
    memoryGameState = {
        flips: 0,
        pairs: 0,
        flippedCards: [],
        matchedPairs: []
    };
    
    // 选择8对词（16张卡片）
    const selectedWords = [];
    const shuffled = [...chineseWords].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 8; i++) {
        selectedWords.push(shuffled[i]);
        selectedWords.push(shuffled[i]); // 配对
    }
    
    // 打乱顺序
    selectedWords.sort(() => Math.random() - 0.5);
    
    // 创建卡片
    const grid = document.getElementById('memory-grid');
    grid.innerHTML = '';
    selectedWords.forEach((word, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.word = word;
        card.dataset.index = index;
        card.onclick = () => flipCard(card);
        grid.appendChild(card);
    });
    
    updateMemoryScore();
}

function flipCard(card) {
    if (card.classList.contains('flipped') || card.classList.contains('matched')) {
        return;
    }
    
    if (memoryGameState.flippedCards.length >= 2) {
        return;
    }
    
    card.classList.add('flipped');
    const word = card.dataset.word;
    
    // 创建卡片内容容器
    const cardContent = document.createElement('div');
    cardContent.className = 'card-content';
    cardContent.textContent = word;
    
    const speakBtn = document.createElement('button');
    speakBtn.className = 'card-speak-btn';
    speakBtn.textContent = '🔊';
    speakBtn.title = '点击听发音';
    speakBtn.onclick = (e) => {
        e.stopPropagation();
        speakChinese(word);
    };
    
    cardContent.appendChild(speakBtn);
    card.appendChild(cardContent);
    
    // 自动播放发音
    setTimeout(() => {
        speakChinese(word);
    }, 200);
    
    memoryGameState.flippedCards.push(card);
    memoryGameState.flips++;
    
    if (memoryGameState.flippedCards.length === 2) {
        setTimeout(checkMatch, 1000);
    }
    
    updateMemoryScore();
}

function checkMatch() {
    const [card1, card2] = memoryGameState.flippedCards;
    
    if (card1.dataset.word === card2.dataset.word) {
        // 匹配成功
        card1.classList.add('matched');
        card2.classList.add('matched');
        memoryGameState.pairs++;
        memoryGameState.matchedPairs.push(card1.dataset.word);
        
        // 检查是否完成
        if (memoryGameState.pairs === 8) {
            setTimeout(() => {
                alert('🎉 恭喜你！完成了所有配对！');
            }, 500);
        }
    } else {
        // 不匹配，翻回去
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        card1.innerHTML = '';
    }
    
    memoryGameState.flippedCards = [];
    updateMemoryScore();
}

function updateMemoryScore() {
    document.getElementById('memory-flips').textContent = memoryGameState?.flips || 0;
    document.getElementById('memory-pairs').textContent = memoryGameState?.pairs || 0;
}

// ========== 单词分类游戏 ==========
function startCategoryGame() {
    categoryGameState = {
        score: 0,
        placedWords: []
    };
    
    // 显示分类框
    const categoriesContainer = document.getElementById('categories');
    categoriesContainer.innerHTML = '';
    
    Object.keys(wordCategories).forEach(category => {
        const categoryBox = document.createElement('div');
        categoryBox.className = 'category-box';
        categoryBox.dataset.category = category;
        
        const title = document.createElement('h3');
        title.textContent = category;
        categoryBox.appendChild(title);
        
        const wordSlot = document.createElement('div');
        wordSlot.className = 'word-slot';
        categoryBox.appendChild(wordSlot);
        
        categoriesContainer.appendChild(categoryBox);
    });
    
    // 显示待分类的单词
    const wordsContainer = document.getElementById('words-to-sort');
    wordsContainer.innerHTML = '';
    
    const wordsToSort = [];
    Object.values(wordCategories).forEach(categoryWords => {
        categoryWords.forEach(word => {
            if (!wordsToSort.includes(word)) {
                wordsToSort.push(word);
            }
        });
    });
    
    wordsToSort.sort(() => Math.random() - 0.5).forEach(word => {
        const chipWrapper = document.createElement('div');
        chipWrapper.className = 'word-chip-wrapper';
        
        const chip = document.createElement('div');
        chip.className = 'word-chip';
        chip.textContent = word;
        chip.dataset.word = word;
        chip.draggable = true;
        
        const speakBtn = document.createElement('button');
        speakBtn.className = 'chip-speak-btn';
        speakBtn.textContent = '🔊';
        speakBtn.title = '点击听发音';
        speakBtn.onclick = (e) => {
            e.stopPropagation();
            speakChinese(word);
        };
        
        chip.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', word);
            chip.classList.add('dragging');
        });
        
        chip.addEventListener('dragend', () => {
            chip.classList.remove('dragging');
        });
        
        chipWrapper.appendChild(chip);
        chipWrapper.appendChild(speakBtn);
        wordsContainer.appendChild(chipWrapper);
    });
    
    // 设置拖放区域
    document.querySelectorAll('.category-box').forEach(box => {
        box.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        box.addEventListener('drop', (e) => {
            e.preventDefault();
            const word = e.dataTransfer.getData('text/plain');
            checkCategoryPlacement(word, box);
        });
    });
    
    updateCategoryScore();
}

function checkCategoryPlacement(word, categoryBox) {
    const category = categoryBox.dataset.category;
    const correctWords = wordCategories[category];
    
    if (correctWords.includes(word)) {
        // 正确
        const chip = document.querySelector(`.word-chip[data-word="${word}"]`);
        if (chip && !chip.classList.contains('placed')) {
            chip.classList.add('placed');
            categoryGameState.score += 10;
            categoryGameState.placedWords.push(word);
            
            const wordSlot = categoryBox.querySelector('.word-slot');
            const placedWrapper = document.createElement('div');
            placedWrapper.className = 'placed-word-wrapper';
            
            const placedChip = document.createElement('span');
            placedChip.className = 'placed-word';
            placedChip.textContent = word;
            
            const placedSpeakBtn = document.createElement('button');
            placedSpeakBtn.className = 'placed-speak-btn';
            placedSpeakBtn.textContent = '🔊';
            placedSpeakBtn.title = '点击听发音';
            placedSpeakBtn.onclick = () => speakChinese(word);
            
            placedWrapper.appendChild(placedChip);
            placedWrapper.appendChild(placedSpeakBtn);
            wordSlot.appendChild(placedWrapper);
            
            // 移除原chip
            chip.parentElement.remove();
            
            updateCategoryScore();
            
            // 检查是否完成
            const totalWords = Object.values(wordCategories).flat().filter((w, i, arr) => arr.indexOf(w) === i).length;
            if (categoryGameState.placedWords.length === totalWords) {
                setTimeout(() => {
                    alert('🎉 太棒了！所有单词都分类正确！');
                }, 500);
            }
        }
    } else {
        // 错误提示
        alert(`❌ ${word} 不属于 ${category} 类别`);
    }
}

function updateCategoryScore() {
    document.getElementById('category-score').textContent = categoryGameState?.score || 0;
}

// ========== Bingo游戏 ==========
function startBingoGame() {
    bingoGameState = {
        selectedWords: [],
        calledWords: [],
        gridWords: []
    };
    
    // 生成5x5的Bingo卡片（中心是"BINGO"）
    const availableWords = [...chineseWords].sort(() => Math.random() - 0.5);
    bingoGameState.gridWords = availableWords.slice(0, 24); // 24个词 + 1个中心
    
    const grid = document.getElementById('bingo-grid');
    grid.innerHTML = '';
    
    for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'bingo-cell';
        
        if (i === 12) {
            // 中心格子
            cell.textContent = '🎯';
            cell.classList.add('center');
        } else {
            const wordIndex = i < 12 ? i : i - 1;
            const word = bingoGameState.gridWords[wordIndex];
            
            const wordText = document.createElement('span');
            wordText.textContent = word;
            wordText.className = 'bingo-word-text';
            
            const speakBtn = document.createElement('button');
            speakBtn.className = 'bingo-speak-btn';
            speakBtn.textContent = '🔊';
            speakBtn.title = '点击听发音';
            speakBtn.onclick = (e) => {
                e.stopPropagation();
                speakChinese(word);
            };
            
            cell.appendChild(wordText);
            cell.appendChild(speakBtn);
            cell.dataset.word = word;
            cell.onclick = () => toggleBingoCell(cell);
        }
        
        grid.appendChild(cell);
    }
    
    document.getElementById('called-words').innerHTML = '';
    updateBingoScore();
}

function toggleBingoCell(cell) {
    const word = cell.dataset.word;
    if (!word) return;
    
    if (cell.classList.contains('selected')) {
        cell.classList.remove('selected');
        bingoGameState.selectedWords = bingoGameState.selectedWords.filter(w => w !== word);
    } else {
        cell.classList.add('selected');
        bingoGameState.selectedWords.push(word);
    }
    
    updateBingoScore();
    checkBingo();
}

function callNextWord() {
    if (bingoGameState.calledWords.length >= chineseWords.length) {
        alert('所有词都已经叫过了！');
        return;
    }
    
    let nextWord;
    do {
        nextWord = chineseWords[Math.floor(Math.random() * chineseWords.length)];
    } while (bingoGameState.calledWords.includes(nextWord));
    
    bingoGameState.calledWords.push(nextWord);
    
    const calledContainer = document.getElementById('called-words');
    const wordWrapper = document.createElement('div');
    wordWrapper.className = 'called-word-wrapper';
    
    const wordTag = document.createElement('span');
    wordTag.className = 'called-word';
    wordTag.textContent = nextWord;
    
    const speakBtn = document.createElement('button');
    speakBtn.className = 'called-speak-btn';
    speakBtn.textContent = '🔊';
    speakBtn.title = '点击听发音';
    speakBtn.onclick = () => speakChinese(nextWord);
    
    wordWrapper.appendChild(wordTag);
    wordWrapper.appendChild(speakBtn);
    calledContainer.appendChild(wordWrapper);
    
    // 自动播放发音
    setTimeout(() => {
        speakChinese(nextWord);
    }, 200);
    
    // 自动标记匹配的格子
    const matchingCell = document.querySelector(`.bingo-cell[data-word="${nextWord}"]`);
    if (matchingCell && !matchingCell.classList.contains('selected')) {
        toggleBingoCell(matchingCell);
    }
}

function checkBingo() {
    const cells = Array.from(document.querySelectorAll('.bingo-cell:not(.center)'));
    const selectedCells = cells.filter(cell => cell.classList.contains('selected'));
    
    if (selectedCells.length >= 5) {
        // 检查是否有Bingo（一行、一列或对角线）
        const grid = Array.from(document.querySelectorAll('.bingo-cell'));
        const rows = [];
        const cols = [];
        
        for (let i = 0; i < 5; i++) {
            rows.push(grid.slice(i * 5, (i + 1) * 5));
            cols.push([grid[i], grid[i + 5], grid[i + 10], grid[i + 15], grid[i + 20]]);
        }
        
        const diag1 = [grid[0], grid[6], grid[12], grid[18], grid[24]];
        const diag2 = [grid[4], grid[8], grid[12], grid[16], grid[20]];
        
        const allLines = [...rows, ...cols, diag1, diag2];
        
        for (const line of allLines) {
            const selectedInLine = line.filter(cell => cell.classList.contains('selected') || cell.classList.contains('center'));
            if (selectedInLine.length === 5) {
                alert('🎉 BINGO！你赢了！');
                return;
            }
        }
    }
}

function updateBingoScore() {
    document.getElementById('bingo-selected').textContent = bingoGameState?.selectedWords.length || 0;
}

