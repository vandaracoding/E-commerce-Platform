# Initial ERD
```mermaid
erDiagram
 Categories ||--o{ Products : contains
 Brands o|--o{ Products : brands
```

```mermaid
erDiagram
 USERS ||--o{ REFRESH_TOKENS : owns
 USERS ||--o{ PASSWORD_RESET_TOKENS : owns
 USERS o|--o{ PRODUCTS : sells
 CATEGORIES ||--o{ PRODUCTS : categorizes
 BRANDS o|--o{ PRODUCTS : brands
```
