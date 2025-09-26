from flask import Flask, jsonify, request, render_template, send_from_directory

app = Flask(__name__)

# Dados de exemplo (mantidos para o funcionamento)
DADOS_PORTAL = {
    'vendedores': {
        'Rafael Montini': {
            'clientes': ['AMERICANAS LOJAS', 'BEMOL', 'CEA'],
        },
        'Diego Pontes de Carvalho': {
            'clientes': ['ATACADÃO', 'CASAS BAHIA'],
        }
    },
    'produtos': {
        'Coletor Zebra MC3300': {
            'fabricante': 'Zebra Technologies',
            'preco': 'R$ 5.500,00',
            'especificacoes': {
                'Ambiente': 'Uso geral',
                'Leitura': 'Leitor Imager 1D/2D'
            }
        },
        'Impressora Zebra ZT231': {
            'fabricante': 'Zebra Technologies',
            'preco': 'R$ 3.200,00',
            'especificacoes': {
                'Tipo': 'Impressora industrial',
                'Conectividade': 'USB, Ethernet'
            }
        }
    }
}

# Rota principal que renderiza o HTML
@app.route('/')
def home():
    return render_template('index.html')

# Rota para retornar a lista de todos os vendedores
@app.route('/api/vendedores')
def get_vendedores():
    return jsonify(list(DADOS_PORTAL['vendedores'].keys()))

# Rota para retornar os clientes de um vendedor específico
@app.route('/api/vendedores/<nome_vendedor>/clientes')
def get_clientes_by_vendedor(nome_vendedor):
    vendedores = DADOS_PORTAL['vendedores']
    if nome_vendedor in vendedores:
        return jsonify(vendedores[nome_vendedor]['clientes'])
    else:
        return jsonify({"erro": "Vendedor não encontrado"}), 404

# Rota para retornar os detalhes de um produto
@app.route('/api/produtos/<nome_produto>')
def get_produto(nome_produto):
    produtos = DADOS_PORTAL['produtos']
    if nome_produto in produtos:
        return jsonify(produtos[nome_produto])
    else:
        return jsonify({"erro": "Produto não encontrado"}), 404
        
# A rota de upload da planilha pode ser adicionada aqui, se necessário.
# Exemplo:
# @app.route('/api/upload_produtos', methods=['POST'])
# def upload_produtos():
#     ...

if __name__ == '__main__':
    app.run(debug=True)