const menuToggle = document.getElementById('menuToggle');
const sidebar = document.querySelector('.sidebar');

const closeMenu = document.getElementById('closeMenu');


const totalProductsDisplay = document.getElementById('totalProducts');
const totalSalesDisplay = document.getElementById('totalSales');
const totalRevenueDisplay = document.getElementById('totalRevenue');
const netProfitDisplay = document.getElementById('netProfit');

const transactionsTable = document.getElementById('idTransactions');

const lowStockTable = document.getElementById('idLowStock');

const bestSellingProductsTable = document.getElementById('idBestSellingProducts');


const productForm = document.getElementById('productForm');
const productName = document.getElementById('productName');
const productCategory = document.getElementById('productCategory');

const buyingPrice = document.getElementById('buyingPrice');
const sellingPrice = document.getElementById('sellingPrice');

const productQuantity = document.getElementById('productQuantity');

const reorderLevel = document.getElementById('reorderLevel');

const productsTableBody = document.getElementById('productsTableBody');


const addProductBtn = document.getElementById('addProductBtn');

const dashboardSection = document.getElementById('dashboardSection');
const salesSection = document.getElementById('salesSection');

const salesLink = document.getElementById('salesLink');
const viewAllSales = document.getElementById('viewAllSales');
const allSalesTable = document.getElementById('allSalesTable');

const productsSection = document.getElementById('productsSection');

const dashboardLink = document.getElementById('dashboardLink');

const productsLink = document.getElementById('productsLink');

let editingProductId = null;
// Open and close the sidebar
menuToggle.addEventListener('click', function () {
    sidebar.classList.toggle('active');
});

closeMenu.addEventListener('click', function () {
    sidebar.classList.remove('active');
});

const defaultProducts = [
    {
        id: 1,
        name: "premium shirts",
        buyingPrice: 800,
        sellingPrice: 1500,
        quantity: 5,
        reorderLevel: 5,
    },
    {
        id: 2,
        name: "Classic Jeans",
        buyingPrice: 1200,
        sellingPrice: 2000,
        quantity: 15,
        reorderLevel: 5,
    },
    {
        id: 3,
        name: "Polo T-shirt",
        buyingPrice: 600,
        sellingPrice: 1000,
        quantity: 30,
        reorderLevel: 10,
    },
    {
        id: 4,
        name: "Designer Shoes",
        buyingPrice: 2000,
        sellingPrice: 3000,
        quantity: 50,
        reorderLevel: 10,


    }

];
let products = JSON.parse(localStorage.getItem('products'));
if (products === null) {
    products = defaultProducts;
    localStorage.setItem('products', JSON.stringify(products));
}
const defaultSales = [
    {
        id: 1,
        productName: "Premium Shirts",
        quantity: 2,
        sellingPrice: 1500,
        buyingPrice: 800,
        date: "2026-12-01"
    },
    {
        id: 2,
        productName: "Classic Jeans",
        quantity: 3,
        sellingPrice: 2000,
        buyingPrice: 1200,
        date: "2026-12-02"
    },
    {
        id: 3,
        productName: "Polo T-shirt",
        quantity: 5,
        sellingPrice: 1000,
        buyingPrice: 600,
        date: "2026-12-02"

    },
    {
        id: 4,
        productName: "Designer Shoes",
        quantity: 2,
        sellingPrice: 3000,
        buyingPrice: 2000,
        date: "2026-12-03"
    }
];

let sales = JSON.parse(localStorage.getItem('sales'));

if (sales === null) {
    sales = defaultSales;
    localStorage.setItem('sales', JSON.stringify(sales));
}
// making the productForm work 

productForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const name = productName.value.trim();
    const category = productCategory.value.trim();

    const buying = Number(buyingPrice.value);
    const selling = Number(sellingPrice.value);

    const quantity = Number(productQuantity.value);
    const reorder = Number(reorderLevel.value);

    if (
        !name ||
        !category ||
        buying <= 0 ||
        selling <= 0 ||
        quantity <= 0 ||
        reorder < 0
    ) {
        alert('Please enter valid product information.');
        return;
    }

    if (editingProductId !== null) {

        const selectedProduct = products.find(function (product) {
            return product.id === editingProductId;
        });

        Object.assign(selectedProduct, {
            name: name,
            category: category,
            buyingPrice: buying,
            sellingPrice: selling,
            quantity: quantity,
            reorderLevel: reorder
        });

        editingProductId = null;

    } else {

        const newProduct = {
            id: Date.now(),
            name: name,
            category: category,
            buyingPrice: buying,
            sellingPrice: selling,
            quantity: quantity,
            reorderLevel: reorder
        };

        products.push(newProduct);
    }

    localStorage.setItem('products', JSON.stringify(products));

    displayProducts();
    displayLowStockProducts();
    updateDashboard();

    productForm.reset();
});
function displayProducts() {
    productsTableBody.innerHTML = '';

    products.forEach(function (product) {


        productsTableBody.innerHTML += `
    <tr>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>KSh ${product.buyingPrice}</td>
        <td>KSh ${product.sellingPrice}</td>
        <td>${product.quantity}</td>
        <td>${product.reorderLevel}</td>
        <td>
            <button class="edit-product-btn" data-id="${product.id}">Edit</button>

<button class="delete-product-btn" data-id="${product.id}">Delete</button>
        </td>
    </tr>
`;

    });
}


productsTableBody.addEventListener('click', function (event) {

    if (event.target.classList.contains('delete-product-btn')) {

        const productId = Number(event.target.dataset.id);
        const confirmDelete = confirm('Are you sure you want to delete this product?');

        if (!confirmDelete) {
            return;
        }
        products = products.filter(function (product) {
            return product.id !== productId;
        });

        localStorage.setItem('products', JSON.stringify(products));

        displayProducts();
        updateDashboard();

    } else if (event.target.classList.contains('edit-product-btn')) {

        const productId = Number(event.target.dataset.id);

        editingProductId = productId;

        const selectedProduct = products.find(function (product) {
            return product.id === productId;
        });

        productName.value = selectedProduct.name;
        productCategory.value = selectedProduct.category || '';

        buyingPrice.value = selectedProduct.buyingPrice;
        sellingPrice.value = selectedProduct.sellingPrice;

        productQuantity.value = selectedProduct.quantity;
        reorderLevel.value = selectedProduct.reorderLevel;
    }

});

function updateSalesAnalytics() {

    const dailySales = sales.reduce(function (accumulator, sale) {
        const existingDate = accumulator.find(function (item) {
            return item.date === sale.date;
        });
        if (existingDate) {
            existingDate.revenue += sale.sellingPrice * sale.quantity;
        } else {
            accumulator.push({
                date: sale.date,
                revenue: sale.sellingPrice * sale.quantity
            });
        }
        return accumulator;
    }, []);

    const salesDates = dailySales.map(function (item) {
        return item.date;
    });

    const salesRevenue = dailySales.map(function (item) {
        return item.revenue;
    });
    saleChart.data.labels = salesDates;
    saleChart.data.datasets[0].data = salesRevenue;
    saleChart.update();

}

const salesCanvas = document.getElementById('salesChart');

const saleChart = new Chart(salesCanvas, {
    type: "line",
    data: {
        labels: [],

        datasets: [{

            label: "Sales Revenue",
            data: [],
            borderColor: "#e85785",
            backgroundColor: "#f422b81f",
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,

                ticks: {
                    callback: function (value) {
                        return "KSh " + value.toLocaleString();
                    }
                }
            }
        },

        plugins: {
            tooltip: {
                callbacks: {
                    label: function (context) {
                        return "Revenue: KSh " + context.parsed.y.toLocaleString();
                    }
                }
            }
        }
    }
});

updateSalesAnalytics();
function updateDashboard() {
    const totalProducts = products.length;


    const totalStock = products.reduce(function (total, product) {
        return total + product.quantity;
    }, 0);


    const totalStockValue = products.reduce(function (total, product) {
        return total + (product.buyingPrice * product.quantity)
    }, 0)


    const totalSales = sales.length;


    const totalRevenue = sales.reduce(function (total, sale) {
        return total + (sale.sellingPrice * sale.quantity);
    }, 0)

    const netProfit = sales.reduce(function (total, sale) {
        return total + ((sale.sellingPrice - sale.buyingPrice) * sale.quantity);
    }, 0)
    totalProductsDisplay.textContent = totalProducts;

    totalSalesDisplay.textContent = totalSales;

    totalRevenueDisplay.textContent = "KSh " + totalRevenue.toLocaleString();

    netProfitDisplay.textContent = "KSh " + netProfit.toLocaleString();

}
updateDashboard();




sales.forEach(function (sale) {
    const row = document.createElement('tr');

    row.innerHTML = `
    <td>${sale.id}</td>
    <td>${sale.productName}</td>
    <td>${sale.date}</td>
    <td>${(sale.sellingPrice * sale.quantity).toLocaleString()}</td>
    <td>Completed</td>
`;
    transactionsTable.appendChild(row);
});

//  function show sales selection and hide all the other products 
function showSalesSection() {
    dashboardSection.style.display = 'none';
    productsSection.style.display = 'none';
    salesSection.style.display = 'block';
}
salesLink.addEventListener('click', function (event) {
    event.preventDefault();
    showSalesSection();

});
viewAllSales.addEventListener('click', function () {
    showSalesSection();
});

// function show dashboard section or activate the dasboard in the side bar 
function showDashboardSection() {
    salesSection.style.display = 'none';
    productsSection.style.display = 'none';
    dashboardSection.style.display = 'block'
}
dashboardLink.addEventListener('click', function (event) {
    event.preventDefault();
    showDashboardSection();
});

function displayAllSales() {
    allSalesTable.innerHTML = '';
    sales.forEach(function (sale, index) {
        const row = document.createElement('tr')
        row.innerHTML = `
    <td>${index + 1}</td>
    <td>${sale.productName}</td>
    <td>${sale.quantity}</td>
    <td>KSh ${sale.sellingPrice.toLocaleString()}</td>
    <td>KSh ${(sale.sellingPrice * sale.quantity).toLocaleString()}</td>
    <td>${sale.date}</td>
    <td>Completed</td>
    <td>
    <button class="edit-sale-btn">
    Edit</button>
    <button class="delete-sale-btn" data-index="${index}">Delete</button>
</td>
     `;
        allSalesTable.appendChild(row);

    });
}

displayAllSales();

allSalesTable.addEventListener('click', function (event) {

    if (event.target.classList.contains('delete-sale-btn')) {
        const index = Number(event.target.dataset.index);

        sales.splice(index, 1);
        localStorage.setItem('sales', JSON.stringify(sales));

        displayAllSales();
        updateDashboard();
        updateSalesAnalytics();
    }

});

function showProductSection() {
    dashboardSection.style.display = 'none';
    salesSection.style.display = 'none';
    productsSection.style.display = 'block';

}
productsLink.addEventListener('click', function (event) {
    event.preventDefault();
    showProductSection();
});

function displayLowStockProducts() {
    lowStockTable.innerHTML = '';

    const lowStockProducts = products.filter(function (product) {
        return product.quantity <= product.reorderLevel;
    });

    lowStockProducts.forEach(function (product) {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.quantity}</td>
            <td>${product.reorderLevel}</td>
            <td><span class="low-stock-status">Low Stock</span></td>
        `;

        lowStockTable.appendChild(row);
    });
}

displayLowStockProducts();

const bestSellingProducts = sales.reduce(function (accumulator, sale) {

    // Check whether the product already exists
    const existingProduct = accumulator.find(function (product) {
        return product.productName === sale.productName;
    });

    // If the product exists, update its totals
    if (existingProduct) {

        existingProduct.quantitySold += sale.quantity;

        existingProduct.revenue += sale.sellingPrice * sale.quantity;

    } else {

        // If it doesn't exist, add a new product
        accumulator.push({
            productName: sale.productName,
            quantitySold: sale.quantity,
            revenue: sale.sellingPrice * sale.quantity
        });
    }

    return accumulator;

}, []);

// Arrange products from highest to lowest quantity sold
bestSellingProducts.sort(function (a, b) {
    return b.quantitySold - a.quantitySold;
});

bestSellingProducts.forEach(function (product) {

    const row = document.createElement('tr');

    row.innerHTML = `
        <td>${product.productName}</td>
        <td>${product.quantitySold}</td>
        <td>KSh ${product.revenue.toLocaleString()}</td>
    `;

    bestSellingProductsTable.appendChild(row);

});





