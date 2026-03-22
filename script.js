// Getting form itself infers the type to HTMLFormElement (used to show all event listeners for a form)
const form = document.querySelector('form');
const itemList = document.querySelector('#item-list');

// NOTE: Here, I used only 'input' as it's the first input. This is useful not for abstraction, but for type inferring (JavaScript is horrible with types)
const itemInput = form.querySelector('input');
const filterInput = document.querySelector('input#filter');
const removeButton = document.querySelector('.remove-item');
const clearButton = document.querySelector('#clear');

// "normal" | "filter" | "edit"
let state = "normal";
// Whenever there's a filter value, put it here:
let filterValue = "";
// Same for editing:
let editElement = null;

// ======================================
//                FEATURES
// ======================================

// Get Items From Local Storage:
function getItemsFromStorage() {
    let localStorageItems;
    if (localStorage.getItem("items")) {
        localStorageItems = JSON.parse(localStorage.getItem("items"));
    }
    else {
        localStorageItems = [];
    }
    return localStorageItems;
}

// 1- Add Item:
// a) To UI:
const addItemUI = (itemValue) => {
    // First create the list element (li), the button element (button) & the icon element (i)
    const listElement = document.createElement('li');
    const buttonElement = document.createElement('button');
    const iconElement = document.createElement('i');

    // Then, add the classes for each of the button and the icon elements respectively and add text to the list item
    buttonElement.className = "remove-item btn-link text-red";
    iconElement.className = "fa-solid fa-xmark";
    listElement.textContent = itemValue;

    // We will use beforeend which injects an element before the closing tag of <li> (since we're using listElement to use insertAdjacentElement() method)
    listElement.insertAdjacentElement('beforeend', buttonElement);
    buttonElement.insertAdjacentElement('beforeend', iconElement);
    itemList.appendChild(listElement);

};

// b) To Local Storage:
const addItemStorage = (itemValue) => {
    // We're creating a new variable to hold the value of local storage's JSON, then we parse it to add more and we overwrite the key "items" with the new values in the local storage (we would have to stringify the object first)
    let localStorageItems = getItemsFromStorage();
    localStorageItems.push(itemValue);
    localStorage.setItem("items", JSON.stringify(localStorageItems));
    updateUI();
};

function removeItem(item) {
    // REFACTOR LOGIC TO LOCAL STORAGE
    // Local Storage Removal:
    let localStorageItems = getItemsFromStorage();
    if (localStorageItems) {
        const removeIndex = localStorageItems.indexOf(item);
        const newLocalStorageItems = localStorageItems.filter((_, index) => index !== removeIndex);
        localStorage.setItem("items", JSON.stringify(newLocalStorageItems));
    }
}

function editItem(item) {
    item.classList.add("dashed");
    itemInput.value = item.textContent;
}

function replaceItemStorage(newItem, oldItem) {
    let localStorageItems = getItemsFromStorage();
    const index = localStorageItems.indexOf(oldItem);

    if (index !== -1) {
        localStorageItems[index] = newItem;
        localStorage.setItem("items", JSON.stringify(localStorageItems));
    }
}

// 2- Remove Item:
itemList.addEventListener('click', (e) => {
    // Preferably, target the button itself, not the icon
    if (e.target !== e.currentTarget && e.target.tagName === 'I') {
        // if (e.target !== e.currentTarget && e.target.tagName === 'BUTTON') {
        // remove(e.target.parentNode.parentNode);

        // This is fragile since any layout change when it comes to parent/children relation will break this line.
        // e.target.parentNode.parentNode.remove();

        // Instead, use this (basically, we will navigate through all parents till we find the CLOSEST li and then target that for the removal):
        // e.target.closest('li').remove();

        // REFACTOR LOGIC TO LOCAL STORAGE
        // Local Storage Removal:
        removeItem(e.target.closest('li').textContent);
        updateUI();

    }
    // We didn't click the 'x' button to remove an item, so now we're asking for edit/update mode
    else {
        state = "edit";
        editElement = e.target.closest('li');
        editItem(editElement);
    }

});

// 3- Clear All Items:
clearButton.addEventListener('click', (e) => {

    if (clearButton.classList.contains("readonly")) {
        return;
    }
    // NOTE: It is indeed correct to remove children one by one via forEach(). However, it is advised to just "replaceChildren" by.. nothing. That's cleaner and easier. Probably faster too.
    // const children = Array.from(itemList.children);
    // console.log(children);

    // children.forEach((child) => {
    // Notice that the next line works. Even though child is of type "Element" & removeChild() requires a "Node" type. That is because "Element" is an *INHERITED* type to Node. The hierarchy goes like this:
    // EventTarget
    //    ↓
    // Node
    //    ↓
    // Element
    //    ↓
    // HTMLElement
    //    ↓
    // HTMLFormElement / HTMLInputElement / HTMLLIElement / etc.
    // Therefore, it makes sense that this works:
    //     itemList.removeChild(child);
    // });

    // Now using Array.from() and creating a variable renders useless. Use this instead:
    // itemList.replaceChildren();


    // This is good, but the solution after it is better. Because this will remove EVERY key-value in the localStorage, basically as if we're starting anew. 
    // localStorage.clear();

    // This is better:
    localStorage.removeItem("items");

    updateUI();
});

// 4- Filter Items:
// NOTE: We used 'keyup' because I tried 'keypress' and 'keydown'. The problem with these (I THINK) is that they register the instance when a button is clicked. The browser doesn't seem to register the keyboard value UNTIL the 'keyup' event launches. I think because you can hold the button and it spams. So you can't really tell if it's a press or a hold till the button is released.
filterInput.addEventListener('input', (e) => {
    if (e.target.value) {
        state = "filter";
    }
    else if (e.target.value === '') {
        state = "normal";
    }
    filterValue = e.target.value;
    updateUI();
});

const filterItems = (filterValue) => {
    const items = Array.from(itemList.children);
    // console.log("Items = ", items);
    // We would want to use innerText. Because textContent showed empty spaces for each innerHTML element replaced EXCEPT the text node itself (the direct child of the parent). While innerHTML, obviously, showed useless HTML. THerefore, innerText is the way.
    // const childrenText = children.map((child) => child.innerText.toLowerCase());
    const childrenText = items.map((child) => child.childNodes[0].textContent.toLowerCase());

    console.log(childrenText);


    childrenText.forEach((childText, i) => {
        console.log("Comparing", filterValue, "with", childText);
        if (childText.includes(filterValue.toLowerCase())) {
            // REMINDER: visibility pretains the element's consumption of the document's space. What you need is display to remove it from the DOM completely.
            // NOTE: We use display = "flex" and not "block" because our HTML/CSS is handling these items as flex and not just blocks.
            // children[i].style.visibility = "visible";
            console.log("Matching!");
            items[i].style.display = "flex";
        }
        else {
            console.log("Not Matching!");
            // children[i].style.visibility = "hidden";
            items[i].style.display = "none";
        }
    });
};

// Add Item (Continuation) (Submission Phase)
form.addEventListener('submit', (e) => {
    // We don't submit anywhere, so we prevent default behavior
    e.preventDefault();

    // Let's use itemInput.value which will give us the value of the field. Then after the item is added, we can just set the value to "" as a reset. REMEMBER: you COULD input nothing (i.e. " "/whitespace, etc.). To solve that, we will store the value in a trimmed variable then use that variable instead.
    const itemValue = itemInput.value.trim();
    if (itemValue) {
        if (state === 'normal') {
            // addItemUI(itemValue);
            addItemStorage(itemValue);
            // NOTE: this is the actual input element, so don't use itemValue or you'll lose the reset.
            itemInput.value = "";
        }
        else if (state === 'edit') {
            replaceItemStorage(itemValue, editElement.textContent);
            itemInput.value = "";
            updateUI();
        }
    }
});

// 5- Update UI State:
const updateUI = () => {

    // Clear items
    itemList.replaceChildren();

    // Re-add All Items From Local Storage
    if (localStorage.getItem("items")) {
        JSON.parse(localStorage.getItem("items")).forEach((item) => {
            addItemUI(item);
        });
    }

    filterItems(filterValue);

    console.log("State:", state);

    if (itemList.children.length > 0) {
        filterInput.style.display = "block";
        clearButton.style.display = "block";
    }
    else {
        filterInput.style.display = "none";
        clearButton.style.display = "none";
        return;
    }

    switch (state) {
        case "normal":
        case "edit":
            clearButton.className = clearButton.className.replace("readonly", "");
            console.log("Edit Element: ", editElement);
            if (state === 'edit' && editElement) {
                editItem(editElement);
            }
            break;
        case "filter":
            if (clearButton.className.includes("readonly")) {
                return;
            }
            console.log(clearButton.className);
            clearButton.className = clearButton.className.concat(" readonly");
            console.log(clearButton.className);
            break;
    }
};

updateUI();