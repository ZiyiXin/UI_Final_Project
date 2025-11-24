document.addEventListener('DOMContentLoaded', function() {
    // Star evolution correct sequence - first three in linear order, then three branches from Red Giant
    const correctBranches = {
        // First part is linear
        'first': [
            'nebula-drop',       // Nebula
            'main-seq-drop',     // Main Sequence Star
            'red-giant-drop',    // Red Giant
        ],
        // Then three possible end points branching from Red Giant
        'branches': [
            'white-dwarf-drop',  // White Dwarf
            'neutron-star-drop', // Neutron Star
            'black-hole-drop'    // Black Hole
        ]
    };

    // Specific hints for each position
    const positionHints = {
        'first': [
            'Everything starts with a nebula', // Position 1
            'Our sun born after the nebula',   // Position 2
            'After the sun burns out, it gets red and giant' // Position 3
        ],
        'branches': [
            'The planet then slowly cooling down', // White Dwarf
            'Or it might keep spinning so fast that it beams pulses', // Neutron Star
            'Or its mass gets so high that could absorb light' // Black Hole
        ]
    };

    // Star data
    const starItems = [
        {
            id: 'black-hole-drop',
            content: 'https://assets2.cbsnewsstatic.com/hub/i/r/2022/05/12/763a81f1-d94a-4e00-ac19-055cb2079594/thumbnail/1280x720/0a67bdebdcdb91b7e1a391a5d87b1217/blackhole.png?v=7613930c2bdb7d1bf55be910a9b022f2',
            hint: 'Gravity is so strong that not even light escapes.',
            name: 'Black Hole'
        },
        {
            id: 'red-giant-drop',
            content: 'https://users.physics.unc.edu/~gcsloan/fun/figures/star_agb.gif',
            hint: "It's just Red & Giant.",
            name: 'Red Giant'
        },
        {
            id: 'nebula-drop',
            content: 'https://imgix.bustle.com/inverse/93/ea/4f/5e/b2eb/464a/85af/c8d3a2d4db35/754349mainbutterflynebulafullfull.jpeg?w=374&h=447&fit=crop&crop=faces&dpr=2',
            hint: "It's a space cloud.",
            name: 'Nebula'
        },
        {
            id: 'white-dwarf-drop',
            content: 'https://cff2.earth.com/uploads/2024/03/09174207/white-dwarf-stars.jpg',
            hint: "It's slowly cooling after the Main Sequence dies.",
            name: 'White Dwarf'
        },
        {
            id: 'neutron-star-drop',
            content: 'https://www.cnet.com/a/img/resize/b43226626ec2e75bf86150661e80d022c3b73984/hub/2024/11/08/95427bc9-f72a-4860-ae81-e6a83d6dd8a9/neutron-star-gettyimages-1291354392.jpg?auto=webp&fit=crop&height=1200&width=1200',
            hint: "It beams radio pulses.",
            name: 'Neutron Star'
        },
        {
            id: 'main-seq-drop',
            content: 'https://theplanets.org/123/2021/05/main-sequence-star-1024x683.png',
            hint: "It's just like our Sun.",
            name: 'Main Sequence'
        }
    ];

    const itemsContainer = document.getElementById('items-container');
    const checkButton = document.getElementById('check-button');
    const resetButton = document.getElementById('reset-button');
    const feedbackContainer = document.getElementById('feedback-container');
    const completionInfo = document.getElementById('completion-info');

    // Current sequences for both sections
    let currentFirstSequence = Array(correctBranches.first.length).fill(null);
    let currentBranchesSequence = Array(correctBranches.branches.length).fill(null);
    let checked = false;
    let completed = false;

    // Score tracking variables
    let correct = 0; // Track correct answers in this question
    let submitted = false; // Track if first submit happened

    // 设置初始进度条为50%
    const progressBar = document.querySelector(".progress-bar");
    if (progressBar) {
        progressBar.style.width = "50%";
        progressBar.setAttribute("aria-valuenow", 50);
    }

    // 打乱数组
    function shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Initialize the celestial objects bank
    function initItemBank() {
        itemsContainer.innerHTML = '';
        const shuffledItems = shuffleArray(starItems);

        shuffledItems.forEach(item => {
            // Check if this item is already placed in either sequence
            if (!currentFirstSequence.some(seqItem => seqItem && seqItem.id === item.id) &&
                !currentBranchesSequence.some(seqItem => seqItem && seqItem.id === item.id)) {

                const itemElement = document.createElement('div');
                itemElement.className = 'drag-item';
                itemElement.setAttribute('draggable', 'true');
                itemElement.setAttribute('data-id', item.id);

                itemElement.innerHTML = `
                    <img src="${item.content}" alt="${item.name}">
                `;

                // Add drag event listeners
                itemElement.addEventListener('dragstart', function(e) {
                    e.dataTransfer.setData('text/plain', item.id);
                    e.dataTransfer.setData('application/json', JSON.stringify(item));

                    // Delay setting opacity to prevent immediate hiding
                    setTimeout(() => {
                        itemElement.style.opacity = '0.5';
                    }, 0);
                });

                itemElement.addEventListener('dragend', function() {
                    itemElement.style.opacity = '1';
                });

                // Add hint display on hover
                itemElement.addEventListener('mouseenter', function() {
                    const hintElement = document.createElement('div');
                    hintElement.className = 'hint';
                    hintElement.textContent = item.hint;
                    itemElement.appendChild(hintElement);
                });

                itemElement.addEventListener('mouseleave', function() {
                    const hintElement = itemElement.querySelector('.hint');
                    if (hintElement) {
                        hintElement.remove();
                    }
                });

                itemsContainer.appendChild(itemElement);
            }
        });
    }

    // Initialize both drop sections
    function initDropSlots() {
        // Initialize first sequence (linear evolution) - each position separately
        for (let i = 0; i < correctBranches.first.length; i++) {
            const sectionContainer = document.getElementById(`drop-sequence-first-${i}`);
            initSingleDropSlot(sectionContainer, correctBranches.first, currentFirstSequence, 'first', i);
        }

        // Initialize branches sequence - each position separately
        for (let i = 0; i < correctBranches.branches.length; i++) {
            const sectionContainer = document.getElementById(`drop-sequence-branches-${i}`);
            initSingleDropSlot(sectionContainer, correctBranches.branches, currentBranchesSequence, 'branches', i);
        }
    }

    // Initialize a single drop slot
    function initSingleDropSlot(containerElement, correctSequence, currentSequence, sectionType, position) {
        containerElement.innerHTML = '';

        const slotElement = document.createElement('div');
        slotElement.className = 'drop-slot';
        slotElement.setAttribute('data-position', position);
        slotElement.setAttribute('data-section', sectionType);

        // If this position already has an item
        if (currentSequence[position]) {
            const item = currentSequence[position];
            slotElement.innerHTML = `
                <img src="${item.content}" alt="${item.name}" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; margin-bottom: 8px;">
            `;

            // If we've checked answers, show correct/incorrect status
            if (checked) {
                if (sectionType === 'first') {
                    // For linear sequence, position matters
                    if (item.id !== correctSequence[position]) {
                        slotElement.classList.add('error');

                        // Add specific position hint tooltip
                        const errorElement = document.createElement('div');
                        errorElement.className = 'error-hint';
                        errorElement.textContent = positionHints.first[position];
                        slotElement.appendChild(errorElement);
                    } else {
                        slotElement.classList.add('correct');
                    }
                } else {
                    // For branches, check if it's in the correct set of end points
                    const correctItemIndex = correctSequence.indexOf(item.id);

                    if (correctItemIndex === -1) {
                        slotElement.classList.add('error');

                        // Error message for an item that shouldn't be in the branches
                        const errorElement = document.createElement('div');
                        errorElement.className = 'error-hint';
                        errorElement.textContent = "This is not a possible end point";
                        slotElement.appendChild(errorElement);
                    } else {
                        slotElement.classList.add('correct');
                    }
                }
            }
        } else {
            slotElement.innerHTML = ``;
        }

        // Add drag-and-drop event listeners
        slotElement.addEventListener('dragover', function(e) {
            e.preventDefault();
            slotElement.classList.add('hover');
        });

        slotElement.addEventListener('dragleave', function() {
            slotElement.classList.remove('hover');
        });

        slotElement.addEventListener('drop', function(e) {
            e.preventDefault();
            slotElement.classList.remove('hover');

            const itemId = e.dataTransfer.getData('text/plain');
            const position = parseInt(slotElement.getAttribute('data-position'));
            const section = slotElement.getAttribute('data-section');

            // Find the dragged item
            const draggedItem = starItems.find(item => item.id === itemId);
            if (!draggedItem) return;

            // Check if this item is already in any sequence and remove it
            let existingIndexFirst = currentFirstSequence.findIndex(item => item && item.id === itemId);
            if (existingIndexFirst !== -1) {
                currentFirstSequence[existingIndexFirst] = null;
            }

            let existingIndexBranches = currentBranchesSequence.findIndex(item => item && item.id === itemId);
            if (existingIndexBranches !== -1) {
                currentBranchesSequence[existingIndexBranches] = null;
            }

            // Update appropriate sequence
            if (section === 'first') {
                currentFirstSequence[position] = draggedItem;
            } else {
                currentBranchesSequence[position] = draggedItem;
            }

            // Reinitialize display
            initItemBank();
            initDropSlots();

            // Reset feedback
            feedbackContainer.classList.add('hidden');
            checked = false;
            completionInfo.classList.add('hidden');
            completed = false;
        });

        containerElement.appendChild(slotElement);
    }

    // Check answers and calculate score
    // 以下是需要修改的 checkAnswer 函数部分
    function checkAnswer() {
        // Check if all slots are filled
        if (currentFirstSequence.includes(null) || currentBranchesSequence.includes(null)) {
            feedbackContainer.textContent = 'Please place all celestial objects before checking.';
            feedbackContainer.classList.remove('hidden', 'success', 'error');
            feedbackContainer.classList.add('error');
            return;
        }
    
        // This variable counts ALL correctly placed items for BOTH display AND server submission
        let totalCorrectPlacements = 0;
    
        // Check first linear sequence - count each correct item individually
        currentFirstSequence.forEach((item, index) => {
            if (item.id === correctBranches.first[index]) {
                totalCorrectPlacements++; // Increment correct placement count
            }
        });
    
        // Check branches - count each correct item individually
        currentBranchesSequence.forEach((item) => {
            if (correctBranches.branches.includes(item.id)) {
                totalCorrectPlacements++; // Increment correct placement count
            }
        });
    
        // Total possible placements
        const totalPossiblePlacements = correctBranches.first.length + correctBranches.branches.length;
        
        // Overall success - all items must be correct
        const isAllCorrect = totalCorrectPlacements === totalPossiblePlacements;
    
        // Update progress bar to 100% after submitting
        const progressBar = document.querySelector(".progress-bar");
        if (progressBar) {
            progressBar.style.width = "100%";
            progressBar.setAttribute("aria-valuenow", 100);
        }
    
        // Send score to server (only on first submission)
        if (!submitted) {
            submitted = true;
            $.ajax({
                type: "PUT",
                url: "/quiz/score",
                contentType: "application/json",
                // Use totalCorrectPlacements for server submission score instead of the separate 'correct' variable
                data: JSON.stringify({ score: totalCorrectPlacements }),
                success: function (response) {
                    console.log("Score updated successfully:", response);
                },
                error: function (request, status, error) {
                    console.error("Error updating score:", error);
                }
            });
        }
    
        // Update feedback message
        if (isAllCorrect) {
            feedbackContainer.textContent = 'Congratulations! Your stellar evolution sequence is correct!';
            feedbackContainer.classList.remove('hidden', 'error');
            feedbackContainer.classList.add('success');
            completionInfo.classList.remove('hidden');
    
            // Show results button instead of next question
            const resultsButton = document.createElement('a');
            resultsButton.href = "/quiz/results";
            resultsButton.className = "btn btn-success results-button";
            resultsButton.textContent = "Check My Score";
    
            // If results button doesn't exist yet, add it
            if (!document.querySelector('.results-button')) {
                feedbackContainer.appendChild(resultsButton);
            }
    
            completed = true;
        } else {
            // Show the actual number of correctly placed items
            feedbackContainer.textContent = `You got ${totalCorrectPlacements} out of ${totalPossiblePlacements} correct placements.`;
            feedbackContainer.classList.remove('hidden', 'success');
            feedbackContainer.classList.add('error');
        }
    
        checked = true;
        initDropSlots(); // Reinitialize to show error/correct markers
    }

    // Reset quiz
    function resetQuiz() {
        currentFirstSequence = Array(correctBranches.first.length).fill(null);
        currentBranchesSequence = Array(correctBranches.branches.length).fill(null);
        checked = false;
        completed = false;
        feedbackContainer.classList.add('hidden');
        completionInfo.classList.add('hidden');

        // 重置后将进度条恢复为50%
        const progressBar = document.querySelector(".progress-bar");
        if (progressBar) {
            progressBar.style.width = "50%";
            progressBar.setAttribute("aria-valuenow", 50);
        }

        initItemBank();
        initDropSlots();
    }

    // 添加按钮事件监听器
    checkButton.addEventListener('click', checkAnswer);
    resetButton.addEventListener('click', resetQuiz);

    // 初始化测验
    initItemBank();
    initDropSlots();
});
