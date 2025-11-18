document.addEventListener("DOMContentLoaded", async () => {
  //  Reads board name from URL
  const boardContainer = document.querySelector("#boardContainer");
  const params = new URLSearchParams(window.location.search);
  // Otherwise creates a new one
  const boardName = params.get("name") || "My First Board";
  document.querySelector("#boardHeaderTitle").textContent = boardName;
  //  Loads saved board if available
  const savedBoards = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  let boardData = savedBoards.find((b) => b.name === boardName);

  //  Allows adding new lists
  //  Allows creating new boards
  const board = document.createElement("div");
  board.classList.add("board");
  board.dataset.boardName = boardName;
  const listContainer = document.createElement("div");
  listContainer.classList.add("lists");
  board.appendChild(listContainer);
  boardContainer.appendChild(board);

  if (boardData) {
    // Load saved lists/cards for this board
    boardData.lists.forEach((list) => {
      createList(list.name, listContainer, list.cards);
    });
  } else {
    //  NEW BOARD - Save it immediately with empty lists
    if (boardName === "My First Board") {
      ["To Do", "In Progress", "Completed"].forEach((listName) =>
        createList(listName, listContainer)
      );
    }
    saveBoardState(boardName); //  SAVE EMPTY BOARD RIGHT AWAY
  }
  createBoardDropdownForBoardPage();
  // List button
  document.querySelector("#addListBtn").addEventListener("click", async () => {
    const listName = await openModal("Enter list name:");
    if (!listName) return;
    createList(listName, listContainer);
  });

  // New board button
  document
    .querySelector("#addBoardBtn")
    ?.addEventListener("click", async () => {
      const name = await openModal("Enter new board name:");
      if (!name) return;
      window.location.href = `board.html?name=${encodeURIComponent(name)}`;
    });
});

document.querySelector("#backHomeBtn").addEventListener("click", () => {
  window.location.href = `index.html`;
});
