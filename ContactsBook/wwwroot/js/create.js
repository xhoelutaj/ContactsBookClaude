  
const emailContainer = document.getElementById("email-container");
const addEmail = document.createElement('button');
addEmail.textContent = "Add Email";
addEmail.type = "button";
addEmail.className = "btn btn-outline-secondary btn-sm";
addEmail.addEventListener('click', () => {
    const div = document.createElement('div');
    const newInput = document.createElement('input');
    newInput.name = "emails";
    newInput.className = "form-control mt-2";
    newInput.placeholder = "Email";
    const removeEmail = document.createElement('button');
    removeEmail.textContent = "Delete Email";
    removeEmail.type = "button";
    removeEmail.className = "btn btn-danger btn-sm";
    removeEmail.addEventListener('click', () => {
        div.remove();
    });
    div.appendChild(newInput);
    div.appendChild(removeEmail);
    emailContainer.appendChild(div);
});
emailContainer.appendChild(addEmail);





const phoneContainer = document.getElementById("phone-container");
const addPhone = document.createElement('button');
addPhone.textContent = "Add Phone";
addPhone.type = "button";
addPhone.className = "btn  btn-outline-secondary btn-sm";
addPhone.addEventListener('click', () => {
    const div = document.createElement('div');
    const newInput = document.createElement('input');
    newInput.name = "phones";
    newInput.className = "form-control mt-2";
    newInput.placeholder = "Phone";
    const removePhone = document.createElement('button');
    removePhone.textContent = "Delete Phone";
    removePhone.type = "button";
    removePhone.className = "btn btn-danger btn-sm";
    removePhone.addEventListener('click', () => {
        div.remove();
    });
    div.appendChild(newInput);
    div.appendChild(removePhone);
    phoneContainer.appendChild(div);

});
phoneContainer.appendChild(addPhone);






const addressContainer = document.getElementById("address-container");
const addAddress = document.createElement('button');
addAddress.textContent = "Add Address";
addAddress.type = "button";
addAddress.className = "btn  btn-outline-secondary btn-sm";
addAddress.addEventListener('click', () => {
    const div = document.createElement('div');
    const newInput = document.createElement('input');
    newInput.name = "addresses";
    newInput.className = "form-control mt-2";
    newInput.placeholder = "Address";
    const removeAddress = document.createElement('button');
    removeAddress.textContent = "Delete Address";
    removeAddress.type = "button";
    removeAddress.className = "btn btn-danger btn-sm";
    removeAddress.addEventListener('click', () => {
        div.remove();
    });
        div.appendChild(newInput);
        div.appendChild(removeAddress);
    addressContainer.appendChild(div);

});
addressContainer.appendChild(addAddress);


