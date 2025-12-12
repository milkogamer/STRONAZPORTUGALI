function ajaxCallback(jsonFile,callbackResult){
    $.ajax({
        url: jsonFile,
        success: callbackResult
    })
}
ajaxCallback("categories.json", function(categories){
            localStorage.setItem("categories", JSON.stringify(categories));
            printDDL(categories,"Categories","categoriesDDL","#print-categories", "category");
            document.querySelector("#categoriesDDL").addEventListener("change", filterProducts)
})
 $.ajax({
        url: "brands.json",
        type: "GET",
        success: function(brands){
            localStorage.setItem("brands", JSON.stringify(brands));
            printDDL(brands,"Brands","brandsDDL","#print-brands", "brand");
            document.querySelector("#brandsDDL").addEventListener("change", filterProducts)
        }
})
 $.ajax({
        url: "discounts.json",
        type: "GET",
        success: function(discounts){
            localStorage.setItem("discounts", JSON.stringify(discounts));
            printDDL(discounts,"Discounts","discountsDDL","#print-discounts", "discount");
            document.querySelector("#discountsDDL").addEventListener("change", filterProducts)
        }
})
 $.ajax({
        url: "sort.json",
        type: "GET",
        success: function(sort){
            localStorage.setItem("sort", JSON.stringify(sort));
            printDDL(sort,"Sort","sortDDL","#print-sort", "sort");
            document.querySelector("#sortDDL").addEventListener("change", filterProducts)
        }
})
document.querySelector("#search").addEventListener("input", filterProducts)
$.ajax({
    url: "products.json",
    type: "GET",
    success: function(products){
       printProducts(products);
        $(".addToCart").on("click", function(){
            let productID = this.getAttribute("data-productId");
            let cart = JSON.parse(localStorage.getItem("cart")) ?? [];
            let exists = false;
            for(let pr of cart){
                if(pr.id == productID){
                    exists = true;
                    pr.quantity += 1;
                }
            }
            if(!exists){
                cart.push({
                    id: productID,
                    quantity: 1
                })
                let numberOfProductsInCart = Number(document.querySelector("#numberOfProducts").innerHTML);
                document.querySelector("#numberOfProducts").innerHTML = numberOfProductsInCart + 1;
 
 
            }
            localStorage.setItem("cart",JSON.stringify(cart));
            alert("You have successfully added product to the cart.");
        })
    },
    error: function(err){
        console.log(err);
 
    }
})
ajaxCallback("products.json", function(products){
    let largestPrice = products[0].price.currentPrice;
    for(let pr of products){
        if(pr.price.currentPrice > largestPrice){
            largestPrice = pr.price.currentPrice;
        }
    }
    let filterPrice = document.querySelector("#filterPrice");
    console.log(largestPrice);
 
    filterPrice.setAttribute("max", largestPrice);
    filterPrice.setAttribute("value", largestPrice);
    document.querySelector("#rangeValue").innerHTML = largestPrice + "&euro;";
})
document.querySelector("#filterPrice").addEventListener("input", function(){
    document.querySelector("#rangeValue").innerHTML = this.value + "&euro;";
    filterProducts();
})
function filterProducts(){
  $.ajax({
            url: "products.json",
            type: "GET",
            success: function(products){
                let categoriesDDLValue = document.querySelector("#categoriesDDL").value;
                let brandsDDLValue = document.querySelector("#brandsDDL").value;
                let discountsDDLValue = document.querySelector("#discountsDDL").value;
                let filterPrice = document.querySelector("#filterPrice").value;
                if(categoriesDDLValue !== "0"){
                    products = products.filter(el => el.categoryID == categoriesDDLValue);
                }
                if(brandsDDLValue !== "0"){
                    products = products.filter(el => el.brandID == brandsDDLValue);
                }
                if(discountsDDLValue !== "0"){
                    products = products.filter(el => el.discountID == discountsDDLValue);
                }
                if(filterPrice > 0){
                    products = products.filter(el => el.price.currentPrice <= filterPrice);
                }
                products = sortProducts(products);
                products = searchProducts(products);
 
                printProducts(products);
            },
            error: function(err){
                console.log(err);      
            }
        })
}
function searchProducts(products){
    let searchValue = document.querySelector("#search").value;
    if(searchValue.length > 2){
        setTimeout(function(){
            //send request to server(to database)
        },500)
        return products.filter(product => product.name.toLowerCase().includes(searchValue.toLowerCase()));
    }
    return products;
 
}
function printProducts(products){
     let printProducts = document.querySelector("#print-products");
     printProducts.innerHTML = "";
    let html = "";
    if(products.length == 0){
        html = `<div class="alert alert-danger">There are no products for this filters.</div>`;
    }else{
        for(product of products){
        html +=`<div class="row my-3 border">
                <div class="col-4">
                    <img src="${product.image}" alt="${product.name}"  width="300px"/>
                </div>
                <div class="col-8">
                    <h3>${product.name}</h3>
                    <p>${getNameFromID(product.categoryID, "categories")}</p>
                    <p class="alert alert-info">${getNameFromID(product.brandID, "brands")}</p>
                    <hr />`;
                    if(product.freeShipping){
                        html +=  `<p class='alert alert-success'>This product has free shipping.</p>`;                
                    }
                    else{
                        html += `<p class='alert alert-danger'>This product does not have free shipping</p>`;
                    }
                    if(product.discountID == null){
                        html += "";
                    }
                    else{
                        html += getDiscount(product.discountID);
                    }
                    if(product.price.oldPrice == null){
                        html += `<strong class="">${product.price.currentPrice}&euro;</strong>`;
                    }
                    else{
                        html += `<del>${product.price.oldPrice}</del><strong class="ms-3">${product.price.currentPrice}&euro;</strong>`;
                    }
                        html += `<div>
                        <p>Specifications:</p>
                        <ul>`;
                    for(spec of product.specification){
                        html += `<li><strong>${spec.name}:</strong>${spec.value}</li>`;
                    }
                    html += `</ul></div>
                    <button type="button" data-productId=${product.id} class="my-2 btn btn-primary addToCart">Add to cart</button>
                    </div></div>`;
    }
    }
    printProducts.innerHTML += html;
}
function getNameFromID(id,nameOfTheArray){
   var array = JSON.parse(localStorage.getItem(nameOfTheArray));
 
   for(item of array){
        if(id == item.id){
            return item.name;
        }
   }
}
function getDiscount(id){
    var discounts = JSON.parse(localStorage.getItem("discounts"));
     for(disc of discounts){
        if(id == disc.id){
            return `<p class="${disc.class}">${disc.name}</p>`;
        }
   }
}
function sortProducts(products){
    let sortValue = document.querySelector("#sortDDL").value;
    let sortedProducts = [];
      sortedProducts = products.sort(function(a, b){
            if(sortValue == "name-asc"){
                if(a.name > b.name){
                    return 1;
                }
                else if(a.name < b.name){
                    return -1;
                }
                else{
                    return 0;
                }
                // return a.name.localeCompare(b.name);
            }
            if(sortValue == "name-desc"){
                 if(a.name > b.name){
                    return -1;
                }
                else if(a.name < b.name){
                    return 1;
                }
                else{
                    return 0;
                }
                // return b.name.localeCompare(a.name);
            }
            if(sortValue == "price-asc"){
                return a.price.currentPrice - b.price.currentPrice;
            }
             if(sortValue == "price-desc"){
                return b.price.currentPrice - a.price.currentPrice;
            }
        })
 
        return sortedProducts;
 
}
function printDDL(data,labelName,idName,parentDiv,type){
    let parent = document.querySelector(parentDiv);
    let html = `<div class="form-group">
        <label class="form-label">${labelName}</label>
        <select class="form-select" id="${idName}"> 
            <option value="0">Choose</option>`;
    for(let item of data){
        if(type == "sort"){
            html += `<option value="${item.value}">${item.name}</option>`;
        }
        else{
            html += `<option value="${item.id}">${item.name}</option>`;
        }
        // html += type == "sort" ? `<option value="${item.value}">${item.name}</option>` : `<option value="${item.id}">${item.name}</option>`;
    }
    html += `</select></div>`;
    parent.innerHTML = html;
}
//SHOPPING CART
let cart = JSON.parse(localStorage.getItem("cart")) ?? [];
document.querySelector("#numberOfProducts").innerHTML = cart.length;