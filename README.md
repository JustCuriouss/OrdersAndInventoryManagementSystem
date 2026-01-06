# Order Management System

This repository contains the source code for the Order Management System, consisting of a .NET 8 Web API backend and an Angular frontend.

## Project Structure

- **Backend/Project**: Contains the .NET solution and projects.
  - `OrderManagement.API`: The entry point for the REST API.
  - `OrderManagement.Core`: Domain models and business logic.
  - `OrderManagement.Infrastructure`: Data access and external services.
- **Frontend/smart-inventory-app**: Contains the Angular application.

## Prerequisites

Ensure you have the following installed on your machine:

- **.NET 8 SDK**: [Download here](https://dotnet.microsoft.com/en-us/download/dotnet/8.0)
- **Node.js (LTS)**: [Download here](https://nodejs.org/)
- **Angular CLI**: Install via command line: `npm install -g @angular/cli`
- **SQL Server**: (LocalDB or full instance, check connection strings)

---

## Backend Setup

1. **Navigate to the API Directory**:
   ```bash
   cd Backend/Project/OrderManagement.API
   ```

2. **Configuration**:
   - Check `appsettings.json` for database connection strings and other configurations. Update if necessary to match your local environment.

3. **Restore Dependencies**:
   ```bash
   dotnet restore
   ```

4. **Run the Application**:
   ```bash
   dotnet run
   ```
   The backend API will start (usually at `http://localhost:5000` or `https://localhost:5001`).

5. **API Documentation**:
   - Once running, navigate to `https://localhost:7152/swagger` (or the port specified in your launch logs) to view the Swagger UI.

---

## Frontend Setup

1. **Navigate to the Angular App Directory**:
   ```bash
   cd Frontend/smart-inventory-app
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run the Application**:
   ```bash
   npm start
   ```
   or
   ```bash
   ng serve
   ```

4. **Access the App**:
   - Open your browser and navigate to `http://localhost:4200`.

---

## Troubleshooting

- **CORS Issues**: If the frontend cannot communicate with the backend, ensure the backend CORS policy allows requests from `http://localhost:4200`.
- **Database Connection**: Ensure your SQL Server instance is running and the connection string in `appsettings.json` is correct.
- **Node Modules**: If you encounter issues with frontend packages, try deleting the `node_modules` folder and running `npm install` again.
