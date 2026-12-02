# Singles For Christ, MOPH Cabanatuan - Christmas Party Gallery

A mobile-first, Instagram-style photo gallery for **Singles For Christ, MOPH Cabanatuan - Christmas Party (December 12, 2026)** featuring a **Minimalist & Modern Royal Blue** design, a **3–5s Modern Circular Orbital Ring Preloader**, a **Google Sheets Guest List Login (`FirstName`, `LastName`, optional `Nickname`)**, **Swipeable Multi-Photo Carousels**, and a **Fixed Bottom Navigation Bar** for Camera & Upload.

---

## 1. Connected Google Resources (`eronwah0028@gmail.com`)

Your new Google Sheet and Google Drive folder are already configured at the top of [`backend/Code.gs`](./backend/Code.gs):

- **Google Sheet (`SHEET_ID`):** `1mv-urZH7X8zmnMKxC0_jsvJsxV3eR4JZEZraK3VV3xs`
  - Link: https://docs.google.com/spreadsheets/d/1mv-urZH7X8zmnMKxC0_jsvJsxV3eR4JZEZraK3VV3xs/edit
- **Google Drive Photos Folder (`FOLDER_ID`):** `1_YNlRIMNWUZiKkhak6MVb0CbPAH_yg-S`
  - Link: https://drive.google.com/drive/folders/1_YNlRIMNWUZiKkhak6MVb0CbPAH_yg-S
- **Admin Passcode (`ADMIN_PASSCODE`):** `sfc2026cab` *(stored only in `backend/Code.gs`)*

---

## 2. Google Sheets Tab Names & Column Headers

Your Google Sheet (`SFC - Christmas Party 2026`) is formatted with these **3 tabs**:

### Tab 1: `Guests` *(Attendee List for Login Lookup)*
| Column A | Column B | Column C |
|---|---|---|
| **`FirstName`** | **`LastName`** | **`Nickname`** |
| `Eron` | `Cuartero` | `Eron` |

- **How Guest Login works:**
  1. Right after the 3.5-second circular loading screen, the user sees the **Guest Check-In** screen with 3 boxes:
     - **First Name** *(required)*
     - **Last Name** *(required)*
     - **Nickname** *(optional)*
  2. `Code.gs` checks `FirstName` + `LastName` (case-insensitive) against the **`Guests`** tab.
  3. If the member typed a **Nickname** on login (or already has a `Nickname` in Column C), their **Nickname** is displayed on all their posts and comments (and saved into Column C of the `Guests` tab).
  4. If no Nickname is provided anywhere, **`FirstName LastName`** is displayed on their posts and comments by default.

### Tab 2: `Posts`
| Col A | Col B | Col C | Col D | Col E | Col F | Col G | Col H | Col I |
|---|---|---|---|---|---|---|---|---|
| `PostID` | `Timestamp` | `GuestName` | `Caption` | `ImageURL` | `DriveFileID` | `LikesCount` | `Status` | `LikedBy` |

### Tab 3: `Comments`
| Col A | Col B | Col C | Col D | Col E | Col F | Col G | Col H | Col I |
|---|---|---|---|---|---|---|---|---|
| `CommentID` | `PostID` | `Timestamp` | `GuestName` | `CommentText` | `Status` | `LikesCount` | `ReplyTo` | `LikedBy` |

---

## 3. Deploying Your New Apps Script Project (`Code.gs`)

1. Sign in to [https://script.google.com](https://script.google.com) as **`eronwah0028@gmail.com`** and click **New project**.
2. Name the project **`SFC Christmas Party 2026 Backend`**.
3. Replace the editor contents with [`backend/Code.gs`](./backend/Code.gs) and press **Save (`Ctrl+S`)**.
4. In the top toolbar dropdown, select **`setup`** and click **Run** to authorize Google Sheets & Google Drive access.
5. Click **Deploy → New deployment → Select type: Web app**:
   - **Description:** `SFC Christmas Party Gallery v1`
   - **Execute as:** `Me (eronwah0028@gmail.com)`
   - **Who has access:** `Anyone`
6. Click **Deploy** and copy your new **`/exec` Web App URL**.
7. Your live `/exec` URL is already configured in [`app.js`](./app.js) at line 17:
   ```javascript
   API_URL: 'https://script.google.com/macros/s/AKfycbxIvT3Rdhof_dwxf3SPXPRj8CmStt8m7ztv5FPYfJLEpLopip9JMrWmdSmJvAlmqsaNHQ/exec',
   ```

---

## 4. Printing Event QR Cards (`qr-cards.html`)

Open [`qr-cards.html`](./qr-cards.html) in your browser (or tap **`🖨️ QR Cards`** from the Admin Mode banner after tapping the header title 5 times and entering `sfc2026cab`). Paste your hosted gallery URL and click **`🖨️ Print / Save as PDF`** or **`⬇ Download QR PNG`**.
