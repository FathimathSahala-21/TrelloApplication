// LOCAL STORAGE KEY
const STORAGE_KEY = "trelloCloneData";
//modal for addBoard
function openModal(title, defaultValue = "") {
  return new Promise((resolve) => {
    document.querySelector("#modalTitle").textContent = title;
    document.querySelector("#modal").classList.remove("hidden");

    const input = document.querySelector("#modalInput");
    // input.value = "";
    input.value = defaultValue;
    input.focus();

    const okBtn = document.querySelector("#okBtn");
    const cancelBtn = document.querySelector("#cancelBtn");

    okBtn.onclick = () => {
      document.querySelector("#modal").classList.add("hidden");
      resolve(input.value);
    };

    cancelBtn.onclick = () => {
      document.querySelector("#modal").classList.add("hidden");
      resolve(null);
    };
  });
}

// SAVE BOARD STATE
function saveBoardState(currentBoardName = null) {
  // Read existing saved boards from localStorage{converting string to object array}
  let boards = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  // 2. Find the current board element in the page
  const boardEl = document.querySelector(".board");
  if (!boardEl) return;

  //  Get board name from multiple sources
  //Guarantees the board ALWAYS has a name to save.
  const boardName =
    currentBoardName ||
    boardEl.dataset.boardName ||
    document.querySelector("#boardHeaderTitle")?.textContent ||
    document.querySelector(".board h2")?.textContent ||
    "Untitled Board";

  const lists = []; //empty array to store lists
  //for each lists on board
  boardEl.querySelectorAll(".list").forEach((listEl) => {
    const cards = [];
    //for each cards on list
    listEl.querySelectorAll(".card").forEach((cardEl) => {
      cards.push({
        title: cardEl.dataset.title,
        description: cardEl.dataset.description,
      });
    });
    lists.push({
      name: listEl.querySelector(".list-title")?.textContent || "Untitled List",
      cards,
    });
  });
  //if already existing board,update else push
  const existingIndex = boards.findIndex((b) => b.name === boardName);
  const boardData = { name: boardName, lists };
  if (existingIndex > -1) {
    boards[existingIndex] = boardData;
  } else {
    boards.push(boardData);
  }
  //converting object to string
  localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
  console.log("Saved:", boardName, lists); // Debug log
}

//logic for creation of new List
// function createList(name, listContainer, cardsData = []) {
//   console.log(listContainer);
//   if (!listContainer) return;

//   const newlist = document.createElement("div");
//   newlist.classList.add("list");
//   newlist.innerHTML = `
//         <h3 class="list-title">${name}</h3>

//     <div class="list-controls">
//         <button class="renameListBtn">Rename</button>
//         <button class="deleteListBtn">Delete</button>
//         <button class="addCardBtn">+ Add Card</button>
//     </div>
//         <div class="cards-container"></div>  <!-- Cards go here -->

//     `;
//   //  append new list to existing list container
//   listContainer.appendChild(newlist);

//   const cardsContainer = newlist.querySelector(".cards-container");

//   // load cards if data provided
//   if (cardsData.length > 0) {
//     cardsData.forEach((c) =>
//       createCard(c.title, c.description, cardsContainer)
//     );
//   }

//   attachListActions(newlist);
//   saveBoardState();
// }
//logic for creation of new List
function createList(name, listContainer, cardsData = [], shouldSave = true) {
  console.log(listContainer);
  if (!listContainer) return;

  const newlist = document.createElement("div");
  newlist.classList.add("list");
  newlist.innerHTML = `
        <h3 class="list-title">${name}</h3>
        
    <div class="list-controls">
        <button class="renameListBtn">Rename</button>
        <button class="deleteListBtn">Delete</button>
        <button class="addCardBtn">+ Add Card</button>
    </div>
        <div class="cards-container"></div>  <!-- Cards go here -->

    `;
  //  append new list to existing list container
  listContainer.appendChild(newlist);

  const cardsContainer = newlist.querySelector(".cards-container");

  // load cards if data provided
  if (cardsData.length > 0) {
    cardsData.forEach((c) =>
      createCard(c.title, c.description, cardsContainer)
    );
  }

  attachListActions(newlist);

  //  Only save if shouldSave is true (default: true)
  if (shouldSave) {
    saveBoardState();
  }
}
//logic for creation of rename , delete ,add card
function attachListActions(listElement) {
  const titleEl = listElement.querySelector(".list-title");
  const renameBtn = listElement.querySelector(".renameListBtn");
  const deleteBtn = listElement.querySelector(".deleteListBtn");
  const addCardBtn = listElement.querySelector(".addCardBtn");
  const cardsContainer = listElement.querySelector(".cards-container");

  enableDragAndDropForContainer(cardsContainer);

  // renameBtn.addEventListener("click", async () => {
  //   const newName = await openModal("Enter new list name:");
  //   if (newName) {
  //     titleEl.textContent = newName;
  //   }
  //   saveBoardState();
  // });
  renameBtn.addEventListener("click", async () => {
    const oldName = titleEl.textContent; // ← get current list name
    const newName = await openModal("Enter new list name:", oldName); // ← pass it here

    if (newName) {
      titleEl.textContent = newName;
    }

    saveBoardState();
  });

  deleteBtn.addEventListener("click", () => {
    listElement.remove();
    saveBoardState();
  });
  //  NEW: Add card logic
  addCardBtn.addEventListener("click", async () => {
    const title = await openModal("Enter card title:");
    if (!title) return;

    const description = await openModal("Enter card description:");

    createCard(title, description, cardsContainer);
    saveBoardState();
  });
}
//create card
function createCard(title, description, cardsContainer) {
  const card = document.createElement("div");
  card.classList.add("card");

  card.innerHTML = `
        <div class="card-content">
            <strong class="card-title">${title}</strong>
            <p class="card-desc">${description || ""}</p>
        </div>

        <div class="card-actions">
            <button class="editCardBtn">Edit</button>
            <button class="deleteCardBtn">×</button>
        </div>
    `;

  //card draggable

  card.setAttribute("draggable", true);
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", null);
    card.classList.add("dragging");
    saveBoardState();
  });
  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    saveBoardState();
  });

  // Save values.   (these value used in saveBoardState)
  card.dataset.title = title;
  card.dataset.description = description || "";

  const titleEl = card.querySelector(".card-title");
  const descEl = card.querySelector(".card-desc");
  const editBtn = card.querySelector(".editCardBtn");
  const deleteBtn = card.querySelector(".deleteCardBtn");

  // EDIT BUTTON CLICK
  editBtn.addEventListener("click", async (event) => {
    event.stopPropagation();

    const newTitle = await openModal("Edit title:", card.dataset.title);
    if (newTitle !== null && newTitle.trim() !== "") {
      card.dataset.title = newTitle;
      titleEl.textContent = newTitle;
    }

    const newDesc = await openModal(
      "Edit description:",
      card.dataset.description
    );

    if (newDesc !== null && newDesc.trim() !== "") {
      card.dataset.description = newDesc;
      descEl.textContent = newDesc;
    }
    saveBoardState();
  });

  //  DELETE BUTTON
  deleteBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    card.remove();
    saveBoardState();
  });

  cardsContainer.appendChild(card);
}

//drag and drop
function enableDragAndDropForContainer(container) {
  //dragover event:Runs continuously while a dragged item is moving over the container.
  container.addEventListener("dragover", (e) => {
    e.preventDefault(); // allow drop
    const dragging = document.querySelector(".dragging");
    if (!dragging) return;
    // This finds the element that comes right after the drag location to find Which card is immediately below the mouse?
    // e.clientY = mouse’s vertical position.
    const afterElement = getDragAfterElement(container, e.clientY);
    // If mouse is below all cards:put dragged card at the bottom.
    if (afterElement == null) {
      container.appendChild(dragging);
    } else {
      container.insertBefore(dragging, afterElement); // Otherwise , insert it before that element.
    }
    saveBoardState();
  });
  //drop event:Runs when the dragged card is released.
  container.addEventListener("drop", (e) => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    if (!dragging) return;
    // Check: Is the dragged card already inside this list?If yes, this is just a reorder (inside the same list). If no, this is a transfer between lists
    if (!container.contains(dragging)) {
      // container = the list you're dropping into.No need to append — card already exists there.

      container.appendChild(dragging); //dragging = the card being dragged.card need to append
    }
    saveBoardState();
  });
}

//function to maintain order
function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".card:not(.dragging)"),
  ];

  if (draggableElements.length === 0) return null;
  // box.top → top position of card on screen

  // box.height / 2 → middle point of card

  // y → mouse position (vertical)
  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

// DELETE BOARD FUNCTION
function deleteBoard(boardName) {
  if (boardName === "My First Board") {
    alert("Cannot delete the default board!");
    return;
  }
  // if ((window.location.href = "index.html")) {
  //   alert("Cannot delete the homePage!");
  //   return;
  // }

  const confirmDelete = confirm(
    `Are you sure you want to delete "${boardName}"?`
  );
  if (!confirmDelete) return;

  // Remove from localStorage
  let boards = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  boards = boards.filter((b) => b.name !== boardName);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));

  // Navigate to My First Board
  window.location.href = "board.html?name=My First Board";
}
// for drop down of boardname

function createBoardDropdownForBoardPage() {
  const header = document.querySelector("header");
  const currentBoardName =
    document.querySelector("#boardHeaderTitle").textContent;
  // REMOVE OLD DROPDOWN IF IT EXISTS (for re-rendering)
  const existingDropdown = header.querySelector("#boardSelectorContainer");
  if (existingDropdown) {
    existingDropdown.remove();
  }
  const dropdownContainer = document.createElement("div");
  dropdownContainer.style.display = "inline-block";
  dropdownContainer.style.marginLeft = "20px";
  const select = document.createElement("select");
  select.id = "boardSelector";

  // MATCH YOUR BUTTON STYLES
  select.style.padding = "10px 20px";
  select.style.fontSize = "13px";
  select.style.backgroundColor = "#026aa7"; // Trello blue
  select.style.color = "white";
  select.style.border = "none";
  select.style.borderRadius = "5px";
  select.style.cursor = "pointer";
  select.style.fontWeight = "bold";

  //  ADD HOVER EFFECT
  select.addEventListener("mouseenter", () => {
    select.style.backgroundColor = "#014f7a";
  });
  select.addEventListener("mouseleave", () => {
    select.style.backgroundColor = "#026aa7";
  });

  const savedBoards = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  //  ADD PLACEHOLDER OPTION FIRST
  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.textContent = "📋 Boards";
  placeholderOption.disabled = true;
  placeholderOption.selected = true; // Always show placeholder
  select.appendChild(placeholderOption);

  // Add all boards to dropdown
  savedBoards.forEach((board) => {
    // if (board.name === "My First Board") return; //  skip default board
    const option = document.createElement("option");
    option.value = board.name;
    option.textContent = board.name;
    //  REMOVE THIS LINE: if (board.name === currentBoardName) option.selected = true;
    select.appendChild(option);
  });

  select.addEventListener("change", (e) => {
    const selectedBoard = e.target.value;
    if (selectedBoard) {
      window.location.href = `board.html?name=${encodeURIComponent(
        selectedBoard
      )}`;
    }
  });

  dropdownContainer.appendChild(select);
  //  ADD DELETE BUTTON HERE
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "🗑️ Delete Board";
  deleteBtn.style.marginLeft = "10px";
  deleteBtn.style.padding = "10px 20px";
  deleteBtn.style.fontSize = "16px";
  deleteBtn.style.backgroundColor = "#026aa7";
  deleteBtn.style.color = "white";
  deleteBtn.style.border = "none";
  deleteBtn.style.borderRadius = "5px";
  deleteBtn.style.cursor = "pointer";
  deleteBtn.style.fontWeight = "bold";

  deleteBtn.addEventListener("mouseenter", () => {
    deleteBtn.style.backgroundColor = "rgba(226, 112, 112, 0.74)";
  });
  deleteBtn.addEventListener("mouseleave", () => {
    deleteBtn.style.backgroundColor = "#026aa7";
  });

  deleteBtn.addEventListener("click", () => {
    deleteBoard(currentBoardName);
  });

  dropdownContainer.appendChild(deleteBtn);

  const title = header.querySelector("h1");
  title.after(dropdownContainer);
}
