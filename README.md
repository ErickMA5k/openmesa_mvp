# OpenMesa

## 📌 Descrição do Projeto
O OpenMesa é um sistema desenvolvido com o objetivo de facilitar o controle de fichas de refeições em um restaurante popular.

O sistema substitui o processo manual de contagem, permitindo o registro digital em tempo real, reduzindo erros e tempo de fechamento.

---

## 🎯 Objetivo
Desenvolver um sistema simples, rápido e acessível para registrar a saída de refeições, melhorando a eficiência operacional da instituição.

---

## 👥 Integrantes
- Erick Melo Amaral  
- Gabriella Policena Aires Teixeira  
- Cristiele Cavalcante Monteiro  
- Leonardo Vinicius Martins Barbosa  
---

## 🏢 Instituição Parceira
Restaurante Popular Jaiara

---

## ⚙️ Funcionalidades
- Registro de fichas em tempo real   
- Armazenamento diário de dados  
- Interface simples e responsiva  

---

## 💻 Tecnologias Utilizadas
- HTML  
- CSS  
- JavaScript
- Typescript
- React.Native
- Expo Go  
- Nest.JS

---

## 📊 Metodologia
O projeto segue a metodologia ágil com uso de:
- Trello (Kanban)
- Sprints
- Versionamento com Git

---

## 🚀 Status do Projeto
Em desenvolvimento - Encontra-se no estágio da Sprint 01

---

## 📅 Planejamento das Sprints (Sujeito a mudanças)
- Sprint 1: Fundação e acesso
- Sprint 2: Operação principal
- Sprint 3: Histórico, fiscalização e contingência
- Sprint 4: Integração com banco de dados e validação

## Usuários de teste

| Usuário | Senha | Nome | Perfil |
| :--- | :--- | :--- | :--- |
| caixa1 | 12345678 | Caixa1 | caixa |
| fiscal1 | 12345678 | Fiscal-Teste | fiscal|
| empresa1 | 12345678 | Empresa-Teste| empresa
| admin1 | Buchada7!7!@ | Administrador | admin


## Estrutura principal

- `src/` — código da aplicação (navegação, contextos, telas e componentes)
- `assets/` — arquivos visuais usados pelo Expo (`icon`, `favicon` e ícones Android)
- `openmesa-assets/` — pacote de identidade visual e tema do projeto
- `app.json` — configuração do Expo

## Como executar

```bash
npm install
npm start
```

Em seguida, escolha o alvo desejado no menu do Expo (`android`, `ios` ou `web`).

## Builds mobile com EAS

O `eas.json` define dois perfis Android:

- `preview`: APK de distribuição interna para testes.
- `production`: AAB para publicação.

Ambos configuram `EXPO_PUBLIC_API_URL` como `https://openmesa-api.duckdns.org`. O app mobile chama essa API; somente o backend acessa o Oracle. Não inclua wallet, senha do banco ou outras credenciais no app.

Quando quiser iniciar um build, instale o EAS CLI, faça login e execute um dos comandos abaixo. Nenhum build é iniciado por esta configuração:

```bash
npm install --global eas-cli
eas login
eas build --platform android --profile preview
# Para gerar o AAB de produção:
eas build --platform android --profile production
```