
        // Funções para controle de exibição das telas
        // Funções para controle de exibição das telas
const secoes = document.querySelectorAll('.secao');

function mostrarSecao(id, carregarDados = false) {
    secoes.forEach(secao => secao.classList.remove('ativa'));
    document.getElementById(id).classList.add('ativa');
    if (carregarDados && id === 'vendedores') {
        carregarVendedores();
    }
}

// Função para lidar com o upload da planilha
const uploadForm = document.getElementById('upload-form');
const uploadStatus = document.getElementById('upload-status');

uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fileInput = document.getElementById('planilha-input');
    const file = fileInput.files[0];

    if (!file) {
        uploadStatus.innerHTML = 'Por favor, selecione um arquivo.';
        return;
    }

    const formData = new FormData();
    formData.append('planilha', file);

    uploadStatus.innerHTML = 'Enviando...';

    try {
        const response = await fetch('http://127.0.0.1:5000/api/upload_produtos', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            uploadStatus.innerHTML = '<span style="color: green;">Dados atualizados com sucesso!</span>';
        } else {
            uploadStatus.innerHTML = `<span style="color: red;">Erro: ${result.erro}</span>`;
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
        uploadStatus.innerHTML = '<span style="color: red;">Erro ao se conectar com o servidor.</span>';
    }
});

async function carregarVendedores() {
    const listaVendedores = document.querySelector('#vendedores .lista-vendedores');
    listaVendedores.innerHTML = '<li>Carregando...</li>';

    try {
        const response = await fetch('http://127.0.0.1:5000/api/vendedores');
        const vendedores = await response.json();

        listaVendedores.innerHTML = ''; // Limpa o "Carregando..."
        vendedores.forEach(nomeVendedor => {
            const li = document.createElement('li');
            li.className = 'card';
            li.onclick = () => mostrarVendedor(nomeVendedor);
            li.innerHTML = `<h3>${nomeVendedor}</h3>`;
            listaVendedores.appendChild(li);
        });
    } catch (error) {
        listaVendedores.innerHTML = '<li>Erro ao carregar vendedores.</li>';
        console.error('Erro:', error);
    }
}

async function mostrarVendedor(nomeVendedor) {
    sessionStorage.setItem('vendedorAtual', nomeVendedor);
    mostrarSecao('vendedor-clientes');
    document.getElementById('titulo-vendedor-clientes').textContent = `Clientes de ${nomeVendedor}`;
    const listaClientes = document.querySelector('#vendedor-clientes .lista-clientes');
    listaClientes.innerHTML = '<li>Carregando clientes...</li>';

    try {
        const response = await fetch(`http://127.0.0.1:5000/api/vendedores/${nomeVendedor}/clientes`);
        const clientes = await response.json();

        listaClientes.innerHTML = '';
        if (clientes.erro) {
            listaClientes.innerHTML = `<li>${clientes.erro}</li>`;
        } else {
            clientes.forEach(clienteNome => {
                const li = document.createElement('li');
                li.className = 'card';
                li.onclick = () => mostrarCliente(clienteNome, nomeVendedor);
                li.innerHTML = `<h3>${clienteNome}</h3>`;
                listaClientes.appendChild(li);
            });
        }
    } catch (error) {
        listaClientes.innerHTML = '<li>Erro ao carregar clientes.</li>';
        console.error('Erro:', error);
    }
}

async function mostrarCliente(nomeCliente, nomeVendedor) {
    sessionStorage.setItem('clienteAtual', nomeCliente);
    mostrarSecao('cliente-produtos');
    document.getElementById('titulo-cliente-produtos').textContent = `Produtos do(a) ${nomeCliente}`;
    const listaProdutos = document.querySelector('#cliente-produtos .lista-produtos');

    // Dados fictícios para simulação de produtos por cliente
    // Esta parte precisaria de um backend mais robusto para ser dinâmica
    const produtosCliente = [
        'Coletor Zebra MC3300',
        'Impressora Zebra ZT231'
    ];

    listaProdutos.innerHTML = '';
    produtosCliente.forEach(produtoNome => {
        const li = document.createElement('li');
        li.className = 'card';
        li.onclick = () => mostrarProduto(produtoNome, nomeCliente, nomeVendedor);
        li.innerHTML = `<h3>${produtoNome}</h3>`;
        listaProdutos.appendChild(li);
    });
}

async function mostrarProduto(nomeProduto) {
    mostrarSecao('produto-detalhes');
    document.getElementById('titulo-produto').textContent = nomeProduto;

    try {
        const response = await fetch(`http://127.0.0.1:5000/api/produtos/${nomeProduto}`);
        const produto = await response.json();

        if (produto.erro) {
            alert('Erro: ' + produto.erro);
            return;
        }

        document.getElementById('fabricante-produto').textContent = produto.fabricante;
        document.getElementById('preco-produto').textContent = produto.preco;

        const corpoTabela = document.getElementById('corpo-tabela-especificacoes');
        corpoTabela.innerHTML = '';
        for (const espec in produto.especificacoes) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${espec}</td><td>${produto.especificacoes[espec]}</td>`;
            corpoTabela.appendChild(tr);
        }
    } catch (error) {
        console.error('Erro:', error);
    }
}

function mostrarEquipamentos(tipo) {
    mostrarSecao('equipamentos-cliente');
    const titulo = document.getElementById('titulo-equipamentos');
    const descricao = document.getElementById('descricao-equipamentos');

    let tituloTexto = '';
    let descricaoTexto = '';

    if (tipo === 'coletores') {
        tituloTexto = 'Coletores';
        descricaoTexto = 'Equipamentos para leitura de códigos de barras e coleta de dados, ideais para gestão de estoque e logística.';
    } else if (tipo === 'impressoras') {
        tituloTexto = 'Impressoras';
        descricaoTexto = 'Soluções para impressão de etiquetas e códigos de barras, com modelos para todas as necessidades, de portáteis a industriais.';
    } else if (tipo === 'rfid') {
        tituloTexto = 'RFID';
        descricaoTexto = 'Tecnologia de identificação por radiofrequência, perfeita para projetos que exigem alta velocidade e precisão de leitura.';
    } else if (tipo === 'terminais') {
        tituloTexto = 'Terminais de Consulta';
        descricaoTexto = 'Dispositivos compactos para que os clientes consultem preços em lojas, melhorando a experiência de compra.';
    }

    titulo.textContent = tituloTexto;
    descricao.textContent = descricaoTexto;
}

// CÓDIGO DO CHATBOT CORRIGIDO E ATUALIZADO
const chatbotWindow = document.querySelector('.chatbot-window');
const chatbotBody = document.querySelector('.chatbot-body');
const homeButton = document.getElementById('home-button');

function toggleChatbot() {
    chatbotWindow.classList.toggle('visible');
    if (chatbotWindow.classList.contains('visible')) {
        // Se o chatbot for aberto, reinicia o chat se já houver conteúdo
        // Isso impede que as opções sumam se o usuário fechar e abrir
        if (chatbotBody.children.length > 2) {
            resetChat();
        }
    }
}

function toggleMaximize() {
    chatbotWindow.classList.toggle('maximized');
}

// Reseta o chat para o estado inicial
function resetChat() {
    chatbotBody.innerHTML = '';
    appendMessage('Olá! Em que posso ajudar?');
    appendOptions(['Vendedor', 'Cliente'], handleOption);
    homeButton.style.display = 'none'; // Esconde o botão ao resetar
}

function appendMessage(text) {
    const message = document.createElement('p');
    message.className = 'chatbot-message';
    message.textContent = text;
    chatbotBody.appendChild(message);
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
}

function appendOptions(options, clickHandler) {
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'chatbot-options';
    options.forEach(option => {
        const button = document.createElement('button');
        button.textContent = option;
        button.onclick = () => {
            appendMessage(`Você escolheu: ${option}`);
            optionsDiv.style.display = 'none';
            clickHandler(option);
        };
        optionsDiv.appendChild(button);
    });
    chatbotBody.appendChild(optionsDiv);
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
}

async function handleOption(option) {
    if (option === 'Vendedor') {
        appendMessage('Por favor, selecione um vendedor:');
        carregarVendedoresChatbot();
    } else if (option === 'Cliente') {
        appendMessage('Selecione um tipo de cliente:');
        appendOptions(['Coletores', 'Impressoras', 'RFID', 'Terminais de Consulta'], handleEquipamentosChatbot);
    }
    // O botão "New Chat" só aparece depois de uma interação
    // Vamos adicioná-lo no final da cadeia de interações, como abaixo
}

async function carregarVendedoresChatbot() {
    try {
        const response = await fetch('http://127.0.0.1:5000/api/vendedores');
        const vendedores = await response.json();
        appendOptions(vendedores, mostrarVendedorChatbot);
    } catch (error) {
        appendMessage('Erro ao carregar vendedores. Tente novamente mais tarde.');
        homeButton.style.display = 'inline-block';
        console.error('Erro:', error);
    }
}

async function mostrarVendedorChatbot(nomeVendedor) {
    appendMessage(`Vendedor: ${nomeVendedor}`);
    appendMessage(`Carregando clientes de ${nomeVendedor}...`);
    try {
        const response = await fetch(`http://127.0.0.1:5000/api/vendedores/${nomeVendedor}/clientes`);
        const clientes = await response.json();

        if (clientes.erro) {
            appendMessage(clientes.erro);
        } else {
            appendMessage(`Selecione um cliente:`);
            appendOptions(clientes, mostrarClienteChatbot);
        }
    } catch (error) {
        appendMessage('Erro ao carregar clientes. Tente novamente mais tarde.');
        homeButton.style.display = 'inline-block';
        console.error('Erro:', error);
    }
}

async function mostrarClienteChatbot(nomeCliente) {
    appendMessage(`Cliente: ${nomeCliente}`);
    appendMessage('Produtos do cliente (lista fictícia):');
    const produtosCliente = ['Coletor Zebra MC3300', 'Impressora Zebra ZT231'];
    appendOptions(produtosCliente, mostrarProdutoChatbot);
}

async function mostrarProdutoChatbot(nomeProduto) {
    appendMessage(`Você selecionou: ${nomeProduto}`);
    try {
        const response = await fetch(`http://127.0.0.1:5000/api/produtos/${nomeProduto}`);
        const produto = await response.json();

        if (produto.erro) {
            appendMessage('Erro: ' + produto.erro);
            return;
        }

        const detalhes = `Fabricante: ${produto.fabricante}\nPreço: ${produto.preco}`;
        appendMessage(detalhes);

        let especificacoes = 'Especificações:';
        for (const espec in produto.especificacoes) {
            especificacoes += `\n- ${espec}: ${produto.especificacoes[espec]}`;
        }
        appendMessage(especificacoes);

        homeButton.style.display = 'inline-block'; // Exibe o botão ao final da conversa
    } catch (error) {
        appendMessage('Erro ao carregar detalhes do produto.');
        homeButton.style.display = 'inline-block';
        console.error('Erro:', error);
    }
}

function handleEquipamentosChatbot(tipo) {
    appendMessage(`Você escolheu a categoria: ${tipo}`);
    appendMessage('Informações sobre a categoria seriam exibidas aqui.');
    homeButton.style.display = 'inline-block';
}

// Inicia o chat quando a página é carregada
document.addEventListener('DOMContentLoaded', resetChat);


document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('planilha-input');
    const fileNameDisplay = document.getElementById('file-name-display');

    if (fileInput) {
        fileInput.addEventListener('change', function() {
            if (this.files && this.files.length > 0) {
                fileNameDisplay.textContent = this.files[0].name;
            } else {
                fileNameDisplay.textContent = 'Nenhum arquivo selecionado';
            }
        });
    }

    // (Seu restante do código JS aqui...)
});


// Função para exibir a seção de conteúdo principal
function mostrarSecao(idSecao) {
    // 1. Esconde todas as seções (Vendedores, Clientes, Registrar)
    const secoes = document.querySelectorAll('.secao');
    secoes.forEach(secao => {
        secao.style.display = 'none';
    });

    // 2. Mostra a seção desejada
    const secaoAtiva = document.getElementById(idSecao);
    if (secaoAtiva) {
        // Se a seção for a 'inicial', garantimos que ela use 'block' ou 'flex'
        // Se for a 'upload-planilha', ela pode usar 'flex' para centralizar
        secaoAtiva.style.display = 'block'; 
        
        // Se você usou 'upload-moderno' para a seção de upload, 
        // talvez precise de 'display: flex;' para ela ficar centralizada.
        if (idSecao === 'upload-planilha') {
             secaoAtiva.style.display = 'flex';
        }
    }}
