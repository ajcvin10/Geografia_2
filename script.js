// script.js

// Variável para armazenar todas as perguntas, carregadas do arquivo JSON
let allQuestions = [];
let questions = []; // Array que irá armazenar as perguntas embaralhadas para a rodada atual do quiz de Geografia
let currentQuestionIndex = 0;
let score = 0;

// Variáveis que serão inicializadas após o DOM carregar
let startScreen;
let quizScreen;
let resultScreen;
let questionCounterElement;
let scoreCounterElement;
let questionTextElement;
let questionImageElement;
let optionsContainer;
let feedbackArea;
let feedbackTextElement;
let nextButton;
let finalScoreElement;
let restartButton;
let feedbackGifElement;


// --- FUNÇÕES AUXILIARES ---

// Função para embaralhar um array (Fisher-Yates shuffle)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]]; // Troca os elementos de posição
  }
}

// --- FUNÇÕES PRINCIPAIS DO QUIZ ---

// Função assíncrona para carregar as perguntas do arquivo questions.json
async function fetchQuestions() {
    try {
        const response = await fetch('questions.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allQuestions = await response.json();
        console.log('Perguntas de Geografia carregadas com sucesso:', allQuestions);
    } catch (error) {
        console.error('Erro ao carregar as perguntas de Geografia:', error);
        alert('Ops! Não foi possível carregar as perguntas do quiz de Geografia. Por favor, tente recarregar a página.');
    }
}


function startGame() {
    if (allQuestions.length === 0) {
        alert('As perguntas não foram carregadas. Por favor, tente recarregar a página.');
        return; // Impede que o jogo comece sem perguntas
    }

    // Cria uma cópia e embaralha todas as questões carregadas para a rodada atual
    questions = [...allQuestions];
    shuffleArray(questions);

    startScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');
    currentQuestionIndex = 0;
    score = 0;
    scoreCounterElement.textContent = score; // Zera o contador de pontos ao iniciar/reiniciar
    
    loadQuestion();
}

function loadQuestion() {
    // Esconde todos os elementos de feedback antes de carregar a próxima pergunta
    feedbackGifElement.classList.add('hidden');
    feedbackTextElement.classList.add('hidden');
    nextButton.classList.add('hidden');
    feedbackArea.classList.add('hidden');
    feedbackArea.classList.remove('correct-feedback', 'incorrect-feedback'); // Limpa classes de feedback anteriores

    // Limpa as opções anteriores
    optionsContainer.innerHTML = '';

    // Verifica se ainda há perguntas
    if (currentQuestionIndex < questions.length) {
        const currentQuestion = questions[currentQuestionIndex];
        questionTextElement.textContent = currentQuestion.pergunta;

        // Limpa e exibe/oculta a imagem da pergunta
        // Removido o `style.display = 'block'` e `style.display = 'none'` para usar apenas `hidden`
        if (currentQuestion.imagem) {
            questionImageElement.src = './assets/images/' + currentQuestion.imagem; // Ajustado o caminho para ./assets/images/
            questionImageElement.classList.remove('hidden'); // Garante que a imagem esteja visível
        } else {
            questionImageElement.classList.add('hidden'); // Oculta a imagem se não houver
            questionImageElement.src = ''; // Limpa o src para evitar quebras visuais
        }

        // Embaralha as opções da pergunta atual
        const shuffledOptions = [...currentQuestion.opcoes];
        shuffleArray(shuffledOptions);

        // Cria os botões de opção
        shuffledOptions.forEach(opcao => {
            const button = document.createElement('button');
            button.textContent = opcao;
            button.classList.add('option-button');
            button.disabled = false; // Garante que o botão esteja habilitado
            button.addEventListener('click', () => selectOption(opcao));
            optionsContainer.appendChild(button);
        });

        updateQuestionCounter();
    } else {
        // Se todas as perguntas foram respondidas, mostra o resultado final
        showResult();
    }
}

function selectOption(selectedAnswer) {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = (selectedAnswer === currentQuestion.respostaCorreta);

    // Desabilita todos os botões após uma seleção e aplica classes de feedback visual
    Array.from(optionsContainer.children).forEach(button => {
        if (button.tagName === 'BUTTON') {
            button.disabled = true; // Desabilita o botão

            if (button.textContent === selectedAnswer) {
                // Adiciona 'selected' ao botão clicado
                button.classList.add('selected');
                // Se a resposta estiver incorreta, adicione a classe 'incorrect'
                if (!isCorrect) {
                    button.classList.add('incorrect');
                }
            }
            if (button.textContent === currentQuestion.respostaCorreta) {
                // Adiciona 'correct' ao botão que contém a resposta correta
                button.classList.add('correct');
            }
        }
    });

    if (isCorrect) {
        score++;
        scoreCounterElement.textContent = score;
    }

    showFeedback(isCorrect);
}

function showFeedback(isCorrect) {
    const currentQuestion = questions[currentQuestionIndex];
    // Ajustado para usar 'explanation' do JSON para feedback textual
    let feedbackMessage = currentQuestion.explanation; 
    // Mantido o caminho genérico para o GIF, já que é o mesmo para todos
    let gifSrc = isCorrect ? './assets/gifs/correct.gif' : './assets/gifs/incorrect.gif';

    // Define a fonte do GIF e o torna visível
    feedbackGifElement.src = gifSrc;
    feedbackGifElement.classList.remove('hidden');

    // Exibe o texto de feedback, o botão de próxima pergunta e a PRÓPRIA ÁREA DE FEEDBACK
    feedbackArea.classList.remove('hidden');
    feedbackTextElement.textContent = feedbackMessage;
    feedbackTextElement.classList.remove('hidden');
    nextButton.classList.remove('hidden');

    // Adiciona a classe de estilo de feedback
    if (isCorrect) {
        feedbackArea.classList.add('correct-feedback');
        feedbackArea.classList.remove('incorrect-feedback'); // Remove a classe incorreta se estiver presente
    } else {
        feedbackArea.classList.add('incorrect-feedback');
        feedbackArea.classList.remove('correct-feedback'); // Remove a classe correta se estiver presente
    }
}

function nextQuestion() {
    currentQuestionIndex++;
    loadQuestion();
}

function showResult() {
    quizScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');
    // Ajustado para mostrar o formato 'score de total'
    finalScoreElement.textContent = `${score} de ${questions.length}`; 
}

function restartQuiz() {
    resultScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    // As variáveis `currentQuestionIndex` e `score` serão zeradas em `startGame()`
    // ao invés de aqui, para que `startGame` seja o único ponto de inicialização.
    // Garante que os elementos de feedback estejam ocultos ao reiniciar o quiz
    feedbackTextElement.classList.add('hidden');
    nextButton.classList.add('hidden');
    feedbackGifElement.classList.add('hidden');
    feedbackArea.classList.add('hidden');
    feedbackArea.classList.remove('correct-feedback', 'incorrect-feedback'); // Limpa classes de feedback

    // `startGame()` será chamada ao clicar no botão 'Iniciar Quiz' novamente.
    // Removido o `fetchQuestions()` daqui, pois `allQuestions` já estará carregado
    // e não precisa ser recarregado a cada reinício.
}

function updateQuestionCounter() {
    questionCounterElement.textContent = `${currentQuestionIndex + 1}/${questions.length}`;
}

// O código dentro deste bloco só será executado DEPOIS que todo o HTML da página for carregado
document.addEventListener('DOMContentLoaded', async function() {
    console.log("DOM content loaded. Initializing elements for Geography Quiz...");
    
    // Inicialize todas as referências aos elementos do DOM aqui
    startScreen = document.getElementById('start-screen');
    quizScreen = document.getElementById('quiz-screen');
    resultScreen = document.getElementById('result-screen');
    questionCounterElement = document.getElementById('question-counter');
    scoreCounterElement = document.getElementById('score-counter');
    questionTextElement = document.getElementById('question-text');
    questionImageElement = document.getElementById('question-image');
    optionsContainer = document.getElementById('options-container');
    feedbackArea = document.getElementById('feedback-area');
    feedbackTextElement = document.getElementById('feedback-text');
    nextButton = document.getElementById('next-button');
    finalScoreElement = document.getElementById('final-score');
    restartButton = document.getElementById('restart-button');
    feedbackGifElement = document.getElementById('feedback-gif');

    // Carrega as perguntas ANTES de configurar os event listeners ou iniciar o jogo
    await fetchQuestions(); // Espera as perguntas serem carregadas

    // Adicione os Event Listeners aqui
    document.getElementById('start-button').addEventListener('click', startGame);
    nextButton.addEventListener('click', nextQuestion);
    restartButton.addEventListener('click', restartQuiz);

    // Certifica-se de que a tela inicial é visível e as outras estão ocultas ao carregar
    startScreen.classList.remove('hidden');
    quizScreen.classList.add('hidden');
    resultScreen.classList.add('hidden');

    console.log("Script.js do Quiz de Geografia carregado e pronto.");
});