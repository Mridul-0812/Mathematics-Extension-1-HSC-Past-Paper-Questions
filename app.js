// State Management
let questionsData = [];
let currentFilter = 'All';

// DOM Elements
const filterContainer = document.getElementById('filter-container');
const questionsContainer = document.getElementById('questions-container');
const currentTopicTitle = document.getElementById('current-topic-title');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    fetchQuestions();
});

// Fetch Data from JSON File
async function fetchQuestions() {
    try {
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        questionsData = await response.json();
        
        // Render Interface
        buildTopicFilters();
        renderQuestions();
    } catch (error) {
        console.error('Error loading question bank:', error);
        questionsContainer.innerHTML = `
            <div class="loading-state">
                <p style="color: #ef4444;">Failed to load questions. Please check that data.json exists.</p>
            </div>
        `;
    }
}

// Generate Dynamic Sidebar Buttons
function buildTopicFilters() {
    // Extract unique topics from the dataset
    const topics = ['All', ...new Set(questionsData.map(q => q.topic))];
    
    filterContainer.innerHTML = topics.map(topic => `
        <button 
            class="filter-btn ${topic === currentFilter ? 'active' : ''}" 
            data-topic="${topic.replace(/"/g, '&quot;')}"
            onclick="selectFilter(this.getAttribute('data-topic'))"
        >
            ${topic}
        </button>
    `).join('');
}

// Handle Filter Switch
function selectFilter(topic) {
    currentFilter = topic;
    currentTopicTitle.textContent = topic === 'All' ? 'All Topics' : topic;
    
    // Update Active Button UI
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if (btn.getAttribute('data-topic') === topic) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderQuestions();
}

// Render Question Cards
function renderQuestions() {
    const filteredQuestions = currentFilter === 'All' 
        ? questionsData 
        : questionsData.filter(q => q.topic === currentFilter);

    if (filteredQuestions.length === 0) {
        questionsContainer.innerHTML = `
            <div class="loading-state">
                <p>No questions found for this topic.</p>
            </div>
        `;
        return;
    }

    questionsContainer.innerHTML = filteredQuestions.map(q => createQuestionCardHTML(q)).join('');

    // Trigger MathJax to re-render mathematical symbols in newly injected HTML
    if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise([questionsContainer]);
    }
}

// Generate Card HTML Template
function createQuestionCardHTML(q) {
    return `
        <article class="question-card" id="card-${q.id}">
            <div class="card-header">
                <span class="source-tag">${q.examSource}</span>
                <span class="topic-tag">${q.topic}</span>
            </div>
            
            <div class="question-body">
                <p>${q.questionText}</p>
                ${q.hasDiagram ? `<img src="${q.diagramUrl}" alt="Diagram for ${q.id}" loading="lazy" />` : ''}
            </div>

            <button class="reveal-btn" onclick="toggleSolution('${q.id}')">
                Reveal Worked Solution
            </button>

            <div class="solution-container hidden" id="sol-${q.id}">
                <h4>Step-by-Step Solution</h4>
                <ol>
                    ${q.solution.steps.map(step => `<li>${step}</li>`).join('')}
                </ol>
                <p><strong>Final Answer:</strong> ${q.solution.finalAnswer}</p>
            </div>
        </article>
    `;
}

// Toggle Solution Visibility
function toggleSolution(id) {
    const solContainer = document.getElementById(`sol-${id}`);
    const btn = document.querySelector(`#card-${id} .reveal-btn`);
    
    const isHidden = solContainer.classList.contains('hidden');
    
    if (isHidden) {
        solContainer.classList.remove('hidden');
        btn.textContent = 'Hide Solution';
        
        // Re-typeset MathJax inside the solution panel when expanded
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise([solContainer]);
        }
    } else {
        solContainer.classList.add('hidden');
        btn.textContent = 'Reveal Worked Solution';
    }
}