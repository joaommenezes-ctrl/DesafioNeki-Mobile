# EventHub 

O **EventHub** é uma aplicação completa para gerenciamento de eventos. O sistema permite que administradores se cadastrem, façam login e gerenciem seus eventos (criar, listar, editar e excluir) de forma intuitiva.

O projeto é composto por um aplicativo móvel em **React Native** e uma API robusta em **Spring Boot**.

---

##  Funcionalidades

###  Mobile (React Native)
* **Autenticação:**
    * Login de Administrador com suporte a "Gravar Senha" (lembrar acesso).
    * Cadastro de novos administradores com validação de senha.
* **Gestão de Eventos:**
    * Listagem visual de eventos (Imagem, Título, Data, Local).
    * **Modal de Criação:** Adicionar evento com upload de imagem.
    * **Edição:** Alterar data e localização.
    * **Exclusão:** Remover eventos da lista.

###  Backend (Spring Boot)
* **Segurança:** Autenticação via **JWT (JSON Web Token)**.
* **API RESTful:**
    * Cadastro e Login de Administradores (Senha Criptografada).
    * CRUD completo de Eventos (Post, Get, Put, Delete).
    * Associação de eventos por ID do Administrador.
* **Documentação:** Swagger (Spring Fox) integrado.

---

##  Tecnologias

* **Mobile:** React Native, React Navigation, Axios.
* **Backend:** Java, Spring Boot, Spring Security, JPA/Hibernate.
* **Banco de Dados:** (PostgreSQL).

---
