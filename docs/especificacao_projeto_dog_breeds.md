# Especificação do Projeto — Dog Breeds

Neste momento, **não implemente nenhuma funcionalidade**.

Analise os requisitos abaixo e elabore um **plano de implementação detalhado** para este projeto.

---

## Objetivo

Desenvolver uma aplicação web estática chamada **Dog Breeds** para consulta de informações sobre raças de cachorro.

O usuário deverá selecionar uma raça em uma lista e visualizar suas informações e um conjunto de imagens obtidas por meio de uma API pública.

---

## Requisitos Funcionais

### Seleção da raça

A página deve possuir um campo **dropdown (select)** contendo todas as raças disponíveis.

Sempre que uma raça for selecionada, a página deverá atualizar automaticamente todas as informações exibidas.

### Informações da raça

Os dados deverão ser obtidos a partir do arquivo CSV já existente na pasta do projeto.

Apresente todas as informações disponíveis para a raça selecionada.

### Galeria de imagens

Após selecionar uma raça, consulte a API **Dog CEO** para obter imagens correspondentes.

As imagens devem ser exibidas em um **carrossel**, permitindo navegar entre elas.

Caso nenhuma imagem esteja disponível para determinada raça, apresente uma mensagem amigável ao usuário.

---

## Fonte dos dados

Os dados das raças já estão disponíveis na pasta do projeto.

Arquivo original:

https://www.kaggle.com/datasets/marshuu/dog-breeds

Não faça download de nenhum arquivo.

---

## Tratamento dos dados

- Elimine registros duplicados.
- Mantenha apenas uma entrada para cada raça.

---

## API de imagens

Utilize a Dog CEO API.

Documentação:

https://dog.ceo/dog-api/documentation/breed

---

## Compatibilidade entre os dados

Os nomes das raças presentes no CSV podem não utilizar exatamente o mesmo padrão adotado pela Dog CEO API.

Durante o planejamento, proponha uma estratégia para realizar esse mapeamento da forma mais simples e confiável possível.

---

## Condições de contorno

- Aplicação completamente estática.
- Não utilizar servidor backend.
- Não utilizar banco de dados.
- Não utilizar frameworks que dependam de build.
- Deve funcionar abrindo apenas o arquivo **index.html**.

---

## Interface

A interface deverá conter:

- título **Dog Breeds**;
- demais textos em português;
- dropdown para seleção da raça;
- painel com informações da raça;
- carrossel de imagens;
- layout responsivo.

---

## Organização do projeto

Organize o projeto utilizando uma estrutura simples e de fácil entendimento.

Escolha a melhor forma de organizar os dados da aplicação considerando que o projeto deve permanecer totalmente estático.

---

## Resultado esperado do planejamento

Não implemente nenhuma funcionalidade.

Apresente apenas:

1. Visão geral da solução.
2. Arquitetura proposta.
3. Estrutura de arquivos e pastas.
4. Estratégia para tratamento do CSV.
5. Estratégia para integração com a Dog CEO API.
6. Estratégia para compatibilizar os nomes das raças.
7. Etapas de implementação.
8. Possíveis riscos e limitações.
9. Sugestões de melhorias futuras.

O plano deve ser suficientemente detalhado para que, após sua aprovação, seja possível iniciar a implementação utilizando o Agent do Cursor.
