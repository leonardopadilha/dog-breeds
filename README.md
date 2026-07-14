# Dog Breeds

Aplicacao web estatica para consultar informacoes de racas de cachorro e visualizar imagens em carrossel usando a API publica Dog CEO.

## Sobre o projeto

O projeto permite:

- selecionar uma raca em um dropdown;
- visualizar os dados da raca a partir de um arquivo CSV local;
- carregar imagens da raca selecionada via Dog CEO API;
- navegar pelas imagens com controles de carrossel;
- usar a interface em layout responsivo, com mensagens de status e fallback.

## Projeto criado com IA

Este projeto foi criado com apoio de **Inteligencia Artificial**, utilizando o **Agent do Cursor** para planejar e implementar a solucao.

## Tecnologias

- HTML5
- CSS3
- JavaScript (vanilla, sem build)
- [Dog CEO API](https://dog.ceo/dog-api/documentation/breed)

## Estrutura de pastas

```text
dog_breeds/
  index.html
  README.md
  assets/
    css/
      styles.css
    js/
      app.js
      csv-parser.js
      breed-mapping.js
      dog-api.js
      carousel.js
  data/
    breed_aliases.json
  docs/
    especificacao_projeto_dog_breeds.md
    dog_breeds.csv
```

## Como executar

### Opcao 1 - Abrindo direto no navegador

Abra o arquivo `index.html` no navegador.

### Opcao 2 - Servidor estatico local (recomendado)

No diretorio do projeto, rode:

```bash
python -m http.server 8765
```

Depois acesse:

`http://127.0.0.1:8765/index.html`

## Fonte dos dados

- CSV de racas: `docs/dog_breeds.csv`
- O arquivo CSV foi retirado de: [Kaggle - Dog Breeds](https://www.kaggle.com/datasets/marshuu/dog-breeds)

## Como funciona

1. O app carrega e interpreta o CSV local.
2. Registros duplicados sao removidos, mantendo uma entrada por raca.
3. O dropdown e preenchido com as racas unicas.
4. Ao selecionar uma raca:
   - o painel exibe todos os campos disponiveis;
   - o app tenta mapear o nome da raca para o padrao da Dog CEO;
   - as imagens sao carregadas e exibidas no carrossel.

## Observacoes e limitacoes

- O projeto e 100% estatico (sem backend e sem banco).
- Algumas racas podem nao ter correspondencia exata na Dog CEO API.
- Dependencia de API externa: indisponibilidade da Dog CEO pode afetar o carregamento de imagens.

## Melhorias futuras

- mover o CSV para `data/dog_breeds.csv` para separar dados de documentacao;
- adicionar busca por texto no dropdown;
- persistir ultima raca selecionada com `localStorage`;
- criar testes automatizados para a camada de mapeamento de racas.
