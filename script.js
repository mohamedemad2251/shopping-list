// Getting form itself infers the type to HTMLFormElement (used to show all event listeners for a form)
const form = document.querySelector('form');
const itemList = document.querySelector('#item-list');
let itemsCount = itemList.children.length;

// NOTE: Here, I used only 'input' as it's the first input. This is useful not for abstraction, but for type inferring (JavaScript is horrible with types)
const itemInput = form.querySelector('input');
const filterInput = document.querySelector('input#filter');
const removeButton = document.querySelector('.remove-item');
const clearButton = document.querySelector('#clear');

// "normal" | "filter" | "edit"
let state = "normal";

// ======================================
//                FEATURES
// ======================================

// 1- Add Item:
const addItem = (itemValue) => {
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

    itemsCount = itemList.children.length;
    updateUI();
};

// 2- Remove Item:
itemList.addEventListener('click', (e) => {
    // Preferably, target the button itself, not the icon
    if (e.target !== e.currentTarget && e.target.tagName === 'I') {
        // if (e.target !== e.currentTarget && e.target.tagName === 'BUTTON') {
        // remove(e.target.parentNode.parentNode);

        // This is fragile since any layout change when it comes to parent/children relation will break this line.
        // e.target.parentNode.parentNode.remove();

        // Instead, use this (basically, we will navigate through all parents till we find the CLOSEST li and then target that for the removal):
        e.target.closest('li').remove();
    }

    itemsCount = itemList.children.length;
    updateUI();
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
    itemList.replaceChildren();

    itemsCount = itemList.children.length;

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

    const items = Array.from(itemList.children);
    // We would want to use innerText. Because textContent showed empty spaces for each innerHTML element replaced EXCEPT the text node itself (the direct child of the parent). While innerHTML, obviously, showed useless HTML. THerefore, innerText is the way.
    // const childrenText = children.map((child) => child.innerText.toLowerCase());
    const childrenText = items.map((child) => child.childNodes[0].textContent.toLowerCase());

    // console.log(childrenText);


    childrenText.forEach((childText, i) => {
        if (childText.includes(e.target.value.toLowerCase())) {
            // REMINDER: visibility pretains the element's consumption of the document's space. What you need is display to remove it from the DOM completely.
            // NOTE: We use display = "flex" and not "block" because our HTML/CSS is handling these items as flex and not just blocks.
            // children[i].style.visibility = "visible";
            items[i].style.display = "flex";
        }
        else {
            // children[i].style.visibility = "hidden";
            items[i].style.display = "none";
        }
    });

    updateUI();
});

// Add Item (Continuation) (Submission Phase)
form.addEventListener('submit', (e) => {
    // We don't submit anywhere, so we prevent default behavior
    e.preventDefault();

    // Let's use itemInput.value which will give us the value of the field. Then after the item is added, we can just set the value to "" as a reset. REMEMBER: you COULD input nothing (i.e. " "/whitespace, etc.). To solve that, we will store the value in a trimmed variable then use that variable instead.
    const itemValue = itemInput.value.trim();
    if (itemValue) {
        addItem(itemValue);
        // NOTE: this is the actual input element, so don't use itemValue or you'll lose the reset.
        itemInput.value = "";
    }
});

// 5- Update UI State:
const updateUI = () => {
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
            console.log(clearButton.classList);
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