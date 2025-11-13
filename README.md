# Password Manager Fixer Extension

## Overview

Password Manager Fixer is a Chrome/Edge browser extension designed for investment managers, IT professionals, and anyone who needs browser password managers to work reliably across websites. Some sites use input fields with type="text" and autocomplete="off" for passwords, preventing browsers like Edge or Chrome from saving and autofilling credentials. This extension automatically converts such fields to type="password" and enables autocomplete="on", restoring compatibility with password managers.

## Features

- Automatically converts all login input fields with type="text" to type="password" and sets autocomplete="on"

- Real-time monitoring with MutationObserver to fix dynamically added fields

- Popup menu with:

    - Manual fix trigger for current page

    - Toggle to enable or disable the extension

    - Counter for how many fields were fixed

    - Usage instructions for the user

- Simple and professional design

- Supports Chrome and Microsoft Edge (Manifest V3)

## Installation

1. Download or clone this repository, then extract it if needed.

2. Go to chrome://extensions or edge://extensions in your browser.

3. Enable Developer mode (top right corner).

4. Click Load unpacked, and select the extracted folder containing the extension files.

5. The extension will appear in your browser and start working automatically.

## Usage

- On any website, the extension scans login forms.

- If any password fields use type="text" and autocomplete="off", they are converted to type="password" and autocomplete="on".

- Edge or Chrome Password Manager will now be able to save and autofill credentials.

- Open the extension's popup to see how many fields were fixed, trigger a manual scan, or toggle functionality.

## Troubleshooting

- If passwords are still not being saved, ensure the extension is enabled.

- Click the popup’s manual trigger if automatic fixes don’t occur immediately.

- Refresh the page or restart the browser if you encounter any issues.

## Contributing

Pull requests, bug reports, and suggestions are welcome. Please ensure your code follows standard best practices and is compatible with Manifest V3.

## License

This project is released under the Apache-2.0 License.
