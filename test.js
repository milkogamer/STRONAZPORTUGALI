let cart = JSON.parse(localStorage.getItem("cart")) ?? [];
document.querySelector("#numberOfProducts").innerHTML = cart.length;
if(document.querySelector("#cartProductsTable")){
    let cartProductsTBody = document.querySelector("#cartProductsTable tbody");
    if(cart.length > 0){
        $.ajax({
            url: "products.json",
            type: "GET",
            success: function(products){
               let idsCart = cart.map(el => Number(el.id));
 
               for(let pr of products){
                    if(idsCart.find(el => el == pr.id)){
                        let element = cart.find(el => el.id == pr.id)
                        cartProductsTBody.innerHTML += `
                        <tr>
                            <td>${pr.id}</td>
                            <td>
                            <img width="100px" src="${pr.image}">
                            </td>
                            <td>${pr.name}</td>
                            <td class="price">${pr.price.currentPrice}</td>
                            <td>
                                <span class="minus me-3" data-id="${pr.id}" style="cursor: pointer;">-</span>
                                <span class="quantity">${element.quantity}</span>
                                <span class="plus ms-3" data-id="${pr.id}" style="cursor: pointer;">+</span>
                            </td>
                            <td class="productTotalPrice">${pr.price.currentPrice * element.quantity}</td>
                            <td><button class="btn btn-danger removeProduct" data-id="${pr.id}">Remove</button>
                        </tr>`;
                    }
                }
                let totalPrice = document.querySelector("#totalPrice");
                let totalPrPrices = document.querySelectorAll(".productTotalPrice");
                let total = 0;
                totalPrPrices.forEach(price => {
                    total += Number(price.innerHTML);
                })
                totalPrice.innerHTML = total;
 
                $(".plus").on("click",function(){
                    let quantity = this.parentElement.querySelector(".quantity");
                    quantity.innerHTML = Number(quantity.innerHTML) + 1;
                    let price = this.parentElement.parentElement.querySelector(".price");
 
                    let productTotalPrice = this.parentElement.parentElement.querySelector(".productTotalPrice");
                    productTotalPrice.innerHTML =  Number(quantity.innerHTML) * Number(price.innerHTML);
 
                    let productInCart = cart.find(el => el.id == this.getAttribute("data-id"));
                    productInCart.quantity += 1;
                    totalPrice.innerHTML = Number(totalPrice.innerHTML) + Number(price.innerHTML);
                    localStorage.setItem("cart", JSON.stringify(cart));
 
                })
                 $(".minus").on("click",function(){
                    let quantity = this.parentElement.querySelector(".quantity");
                    if(Number(quantity.innerHTML) > 1){
                        quantity.innerHTML = Number(quantity.innerHTML) - 1;
                        let price = this.parentElement.parentElement.querySelector(".price");
                        let productTotalPrice = this.parentElement.parentElement.querySelector(".productTotalPrice");
                        productTotalPrice.innerHTML =  Number(quantity.innerHTML) * Number(price.innerHTML);
                        let productInCart = cart.find(el => el.id == this.getAttribute("data-id"));
                        productInCart.quantity -= 1;
                        totalPrice.innerHTML = Number(totalPrice.innerHTML) - Number(price.innerHTML);
                        localStorage.setItem("cart", JSON.stringify(cart));   
                    }
                })
                $(".removeProduct").on("click", function(){
                    let id = this.getAttribute("data-id");
                    let totalPrPrice = this.parentElement.parentElement.querySelector(".productTotalPrice");
                    this.parentElement.parentElement.remove();
                    totalPrice.innerHTML = Number(totalPrice.innerHTML) - Number(totalPrPrice.innerHTML);
                    // var newCart = [];
                    cart = cart.filter(el => el.id !== id);
                    // for(let product of cart){
                    //     if(product.id !== id){
                    //         newCart.push(product)
                    //     }
                    // }
                    localStorage.setItem("cart", JSON.stringify(cart));   
                    document.querySelector("#numberOfProducts").innerHTML = cart.length;
                })
 
 
            }
        })
    }
}