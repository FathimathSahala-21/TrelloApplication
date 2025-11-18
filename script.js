const boardContainer = document.querySelector("#boardContainer");

// Default page logic - FIXED VERSION
function createBoard(name, isDefault = false) {
  const board = document.createElement("div");
  board.classList.add("board");

  // ✅ ADD THIS LINE - Set the board name in dataset
  board.dataset.boardName = name;

  const title = document.createElement("h2");
  title.textContent = name;

  const listContainer = document.createElement("div");
  listContainer.classList.add("lists");

  // If it's the default board, add the 3 standard lists
  if (isDefault) {
    const defaultLists = ["To Do", "In Progress", "Completed"];
    defaultLists.forEach((listName) => {
      createList(listName, listContainer);
    });
  }

  board.appendChild(title);
  board.appendChild(listContainer);
  boardContainer.appendChild(board);

  // Save after creating board
  if (isDefault) {
    saveBoardState(name);
  }
}

// LOAD EXISTING BOARD OR CREATE DEFAULT
function initializePage() {
  const savedBoards = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  const defaultBoardData = savedBoards.find((b) => b.name === "My First Board");

  if (defaultBoardData) {
    // Load saved board
    const board = document.createElement("div");
    board.classList.add("board");

    // ✅ ADD THIS LINE - Set the board name in dataset
    board.dataset.boardName = defaultBoardData.name;

    const title = document.createElement("h2");
    title.textContent = defaultBoardData.name;

    const listContainer = document.createElement("div");
    listContainer.classList.add("lists");

    // Load saved lists with their cards
    defaultBoardData.lists.forEach((listData) => {
      createList(listData.name, listContainer, listData.cards, false); // false = don't save yet
    });

    board.appendChild(title);
    board.appendChild(listContainer);
    boardContainer.appendChild(board);
  } else {
    // No saved data, create fresh default board
    createBoard("My First Board", true);
  }
}

// Initialize the page
initializePage();
createBoardDropdownForBoardPage();

// Create new Board logic
document.querySelector("#addBoardBtn").addEventListener("click", async () => {
  const name = await openModal("Enter new board name:");
  if (!name) return;
  window.location.href = `board.html?name=${encodeURIComponent(name)}`;
});

// Create new Lists
const addListBtn = document.querySelector("#addListBtn");
if (addListBtn) {
  addListBtn.addEventListener("click", async () => {
    const listName = await openModal("Enter list name:");
    if (!listName) return;

    const board = document.querySelector(".board");
    const listContainer = board.querySelector(".lists");

    // createList already calls saveBoardState() internally
    createList(listName, listContainer);
  });
}
