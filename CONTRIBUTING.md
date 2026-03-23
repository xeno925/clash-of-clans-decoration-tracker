# 🤝 Contributing to the Decoration Tracker

Thank you for your interest in contributing! This project is built with the community in mind, and we welcome updates to the decoration database.

## 📝 How to Contribute Data

All decoration data is stored within the `data.js` file. To add a new decoration or update an existing one, please follow these steps:

1.  **Locate the Category:** Find the appropriate section in `data.js` (e.g., `std` for Standard, `cwl` for Clan War League, or `special` for Special Edition).
2.  **Follow the Format:** Add a new object to the array using the exact same keys:
    ```javascript
    {
        n: "Decoration Name",
        img: "URL to Image",
        c: "Cost (e.g., 500 Gems)",
        max: 1 // Maximum quantity available
        // ... (other optional fields)
    }
    ```
3.  **Submit a Pull Request:** Upload your changes to GitHub and submit a PR!

## 🛠️ Local Development

To run the project locally for testing:
1.  Run `npm start` (if you have Node.js installed) or simply open `index.html` in your browser.
2.  Ensure your data changes are reflected correctly in the tables and the dashboard.

*Happy tracking!*
