# PharmaDesk — Pharmacy Calculator

A responsive pharmacy inventory and bill calculator built for PA2 (Unit II: JavaScript ES6+). The app lets a student add items, check quantities and estimated subtotals, and look up public U.S. FDA drug-label information.

## Student details

- **Student:** Ansh Purohit
- **Roll number:** 05
- **Domain calculation:** 5 % 5 = 0
- **Selected domain:** Pharmacy Calculator
- **Personalized starter item:** `Ansh Purohit_05`
- **Starter unit price:** (5 × 15) + 50 = **₹125**

## Features

- Add pharmacy products in a dedicated entry panel, then review and remove them in a separate shopping cart without reloading the page.
- Open the standalone cart page, search saved items, and print a print-friendly bill.
- Open the standalone drug-reference page to search public FDA label information.
- Search cart items and calculate the bill and total units automatically.
- Validate required item names, valid numeric prices, and whole-number quantities with clear messages and limits.
- Save the item list in browser `localStorage` and restore it on a later visit.
- Reset the list to the personalized starter item.
- Fetch real public drug-label data from the openFDA API, with loading, no-results, and error states.
- Responsive dashboard layout for mobile, tablet, and desktop.
- Uses no frontend frameworks. The FDA lookup is informational and is not medical advice.

## Technologies

- HTML5
- Custom CSS3
- Vanilla JavaScript (ES6+)
- Browser Fetch API, DOM APIs, and localStorage
- [openFDA Drug Label API](https://open.fda.gov/apis/drug/label/)

## Run locally

1. Open the `interactive-js-app` folder in Visual Studio Code.
2. Open `index.html` in a browser. For the most reliable API behavior, use the VS Code **Live Server** extension: right-click `index.html` → **Open with Live Server**.
3. Use **Cart** in the top navigation to open `cart.html`; select **Print bill** to print or save the bill as a PDF.
4. Use **Drug reference** to open `drug-reference.html` and search openFDA labels.
5. Keep an internet connection enabled for the openFDA drug lookup and Google Fonts. The calculator works independently of the API.

## JavaScript concepts implemented

- `async`/`await`, `fetch()`, and `try`/`catch` in `drug-reference.js` for the live FDA API request.
- `filter()` for the item search.
- `map()` to build the item rows dynamically.
- `reduce()` to calculate total units and the estimated bill.
- DOM creation, updates, event listeners, and delegated item removal.
- Form validation for required values, numeric limits, and whole-number quantities. No email field is needed for this calculator.
- `localStorage` persistence, safe restoration, and reset.
- `const`, `let`, arrow functions, template literals, optional chaining, and `Intl.NumberFormat`.

## Demo

The app is ready to run locally. Add items, filter the list, remove an item, refresh to confirm that the list is restored, and try a drug name such as **aspirin** in the FDA lookup.

### Screenshots

![PharmaDesk dashboard](screenshots/dashboard.png)

![PharmaDesk cart](screenshots/cart.png)

![PharmaDesk drug reference](screenshots/drug-reference.png)

## GitHub submission guide

### Create and upload the repository

1. Sign in to GitHub and select **New repository**.
2. Name the repository `interactive-js-app`; choose visibility as required by your course. Do not initialize with a README because this folder already contains one.
3. Open this project folder in VS Code. Open **Terminal → New Terminal** and run the commands below from the `interactive-js-app` folder. These initial commands are for the first milestone; stage each later milestone as you implement it:

   ```powershell
   git init
   git add index.html images/logo.png README.md
   git commit -m "Initial project structure and HTML setup"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/interactive-js-app.git
   git push -u origin main
   ```

4. Replace `YOUR-USERNAME` with your GitHub username. Git may prompt you to authenticate using your browser or a personal access token.
5. Screenshots of the dashboard, cart, and drug-reference pages are included. If you recapture them after a UI change, replace the matching images and commit them with the README:

   ```powershell
   git add screenshots/dashboard.png screenshots/cart.png screenshots/drug-reference.png README.md
   git commit -m "Update project screenshots"
   git push
   ```

### Five meaningful commits

For the assignment's five-stage history, make these commits in order as you build. Stage only the milestone's changes, then commit and push:

1. `Initial project structure and HTML setup` — `index.html`, logo asset, and initial README.
2. `Add responsive CSS styling` — `style.css`.
3. `Implement core calculator functionality` — `script.js` item management and totals.
4. `Add FDA fetch, array methods, and validation` — `drug-reference.js` API and search, plus validation in `script.js`.
5. `Implement localStorage and finalize project` — persistence, reset, standalone cart page (`cart.html`, `cart.js`), print styling, and final README.

Commands for the later milestones (run after making that milestone's changes):

```powershell
git add style.css
git commit -m "Add responsive CSS styling"
git push

git add script.js
git commit -m "Implement core calculator functionality"
git push

git add index.html cart.html script.js drug-reference.html drug-reference.js
git commit -m "Add FDA fetch, array methods, and validation"
git push

git add script.js cart.html cart.js style.css README.md
git commit -m "Implement localStorage and finalize project"
git push
```

The complete app in this folder is already built. If you initialize Git after copying all finished files, Git cannot recreate the earlier code states retroactively; make the milestone commits while implementing, or make real, distinct improvements for later commits. Do not use `git commit --allow-empty`.

### Capture and add screenshots

1. Run the app in a desktop browser using Live Server and wait for each page to load.
2. Capture the dashboard, cart, and drug-reference pages with **Win + Shift + S** or a browser screenshot tool.
3. Save the images in `screenshots` as `dashboard.png`, `cart.png`, and `drug-reference.png`.
4. Keep the screenshot references in this README up to date.
5. Stage and commit the images and README, then push:

   ```powershell
   git add screenshots/dashboard.png screenshots/cart.png screenshots/drug-reference.png README.md
   git commit -m "Add project page screenshots"
   git push
   ```
