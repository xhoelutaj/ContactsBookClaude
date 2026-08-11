# Contact Book

A role-based contact management web application built with ASP.NET Core MVC and Entity Framework Core. Contacts support multiple emails, phone numbers, and addresses; access to each operation is gated by role; and the list can be exported to CSV or Excel.

The front end renders the contact list as a 3D address book with page-flip animation and A–Z thumb tabs, progressively enhanced over a plain server-rendered list.

## Features

- **Role-based access control** — five roles (`Reader`, `Creator`, `Updater`, `Deleter`, `Admin`) seeded on startup, enforced with `[Authorize(Roles = …)]` on controller actions
- **Contacts with multiple details** — each contact holds any number of emails, phones, and addresses as related entities
- **Search** — filter by name, email, phone, or address
- **Export** — download the current (filtered) view as CSV or as a `.xlsx` workbook via [ClosedXML](https://github.com/ClosedXML/ClosedXML)
- **Admin panel** — list users with their roles, assign roles, and delete users, with a guard against removing the last admin
- **Authentication** — ASP.NET Core Identity with Razor Pages for login and registration
- **Animated UI** — 3D page-flipping address book (`wwwroot/js/book.js`) and ambient visual effects (`wwwroot/js/fx.js`), both presentation-only and both honouring `prefers-reduced-motion`

## Tech stack

| Layer | Technology |
|---|---|
| Framework | ASP.NET Core MVC (.NET 10) |
| ORM | Entity Framework Core 10 |
| Database | SQL Server (LocalDB / SQL Express) |
| Auth | ASP.NET Core Identity |
| Excel export | ClosedXML |
| Front end | Razor views, Bootstrap 5, vanilla JS (no build step) |

## Getting started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- SQL Server (Express or LocalDB)

### Setup

```bash
git clone https://github.com/xhoelutaj/ContactsBookClaude.git
cd ContactsBookClaude
```

Configure the connection string and the seed admin account. **Do not put these in `appsettings.json`** — use [user secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets), which stay outside the repository:

```bash
cd ContactsBook
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:SQLConnection" "Server=localhost\\SQLEXPRESS;Database=ContactsBook;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets set "AdminSettings:Email" "you@example.com"
dotnet user-secrets set "AdminSettings:Password" "<a strong password>"
```

Apply the migrations and run:

```bash
dotnet ef database update
dotnet run
```

The app starts on <https://localhost:7057>. On first run it creates the five roles and promotes the `AdminSettings:Email` account to `Admin`.

## Project structure

```
ContactsBook/
├── Controllers/          # Contact CRUD, admin user management, home
├── Models/               # Contact, ContactEmail, ContactPhone, ContactAddress
├── Data/                 # DbContext and role/admin seeding
├── Areas/Identity/Pages/ # Login, register, logout
├── Migrations/           # EF Core schema history
├── Views/                # Razor views
└── wwwroot/              # CSS, JS, Bootstrap and jQuery
```

## Configuration

| Key | Purpose |
|---|---|
| `ConnectionStrings:SQLConnection` | SQL Server connection string |
| `AdminSettings:Email` | Email of the account seeded as `Admin` on startup |
| `AdminSettings:Password` | Password for that account when it is first created |

All three are read through `IConfiguration`, so they can equally come from environment variables (`AdminSettings__Email`) or any other configuration provider. The committed `appsettings.json` intentionally ships with empty values.

## Known issues

This project is a learning exercise, and a few things are worth flagging honestly rather than leaving for a reader to discover:

- **`AdminController.AssignRoles` and `AdminController.DeletePOST` have no `[Authorize]` attribute.** Only `Index` is protected, so the role-assignment and user-deletion endpoints can be reached directly by any visitor. These should carry `[Authorize(Roles = "Admin")]`, and the state-changing ones should be `[HttpPost]` with `[ValidateAntiForgeryToken]`.
- **`AdminController` declares an unassigned `RoleManager<IdentityUser>` field** whose type argument should be `IdentityRole`; the constructor receives a `RoleManager<IdentityRole>` and never stores it.
- **Filtering happens in memory.** `ContactController` calls `.ToList()` before searching, so every contact is loaded on each request rather than filtered in SQL.
- **No automated tests.** The CI workflow currently builds only.

## License

[MIT](LICENSE)
