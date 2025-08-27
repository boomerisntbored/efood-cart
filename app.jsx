/* @jsx React.createElement */
const { createRoot } = ReactDOM;
const { BrowserRouter, Routes, Route, Link, NavLink, useNavigate } = ReactRouterDOM;
const { configureStore, createSlice, nanoid, createSelector } = window.RTK;
const { Provider, useDispatch, useSelector } = ReactRedux;

// ---- Mock products (you can replace with API later) ----
const PRODUCTS = [
  { id: "p1", name: "Hambúrguer Clássico", description: "Pão macio, carne 160g, queijo prato e molho da casa.", price: 24.9, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1200&auto=format&fit=crop" },
  { id: "p2", name: "Pizza Marguerita", description: "Molho de tomate, mussarela, manjericão fresco.", price: 39.9, image: "https://images.unsplash.com/photo-1548365328-9f547fb0953a?q=80&w=1200&auto=format&fit=crop" },
  { id: "p3", name: "Sushi Combo", description: "12 peças variadas com salmão e atum.", price: 49.5, image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop" },
  { id: "p4", name: "Tacos Mexicanos", description: "Tortillas de milho com carne e guacamole.", price: 29.9, image: "https://images.unsplash.com/photo-1601924571159-3b241b8793a4?q=80&w=1200&auto=format&fit=crop" },
  { id: "p5", name: "Salada Caesar", description: "Alface, frango grelhado, croutons e parmesão.", price: 22.0, image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1200&auto=format&fit=crop" },
  { id: "p6", name: "Açaí na Tigela", description: "Açaí batido com banana, granola e mel.", price: 18.5, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop" }
];

// ---- Redux slice for cart ----
const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: {} /* id -> {id, name, price, image, qty} */,
    search: ""
  },
  reducers: {
    addToCart: (state, action) => {
      const p = action.payload;
      if(!state.items[p.id]){
        state.items[p.id] = { id: p.id, name: p.name, price: p.price, image: p.image, qty: 1 };
      } else {
        state.items[p.id].qty += 1;
      }
    },
    removeFromCart: (state, action) => {
      delete state.items[action.payload];
    },
    increase: (state, action) => {
      const id = action.payload;
      if(state.items[id]) state.items[id].qty += 1;
    },
    decrease: (state, action) => {
      const id = action.payload;
      if(state.items[id]){
        state.items[id].qty -= 1;
        if(state.items[id].qty <= 0) delete state.items[id];
      }
    },
    clearCart: (state) => {
      state.items = {};
    },
    setSearch: (state, action) => {
      state.search = action.payload;
    }
  }
});

const { addToCart, removeFromCart, increase, decrease, clearCart, setSearch } = cartSlice.actions;

const store = configureStore({
  reducer: { cart: cartSlice.reducer }
});

// Selectors
const selectItemsArray = (state) => Object.values(state.cart.items);
const selectTotal = createSelector([selectItemsArray], (items) =>
  items.reduce((acc, i) => acc + i.price * i.qty, 0)
);

// ---- UI Components ----

function Header(){
  const items = useSelector(selectItemsArray);
  const totalQty = items.reduce((acc,i)=>acc+i.qty,0);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const search = useSelector((s)=>s.cart.search);
  return (
    <header className="header">
      <div className="container header-inner">
        <Link className="brand" to="/">efood</Link>
        <div className="grow">
          <div className="search">
            <input
              placeholder="Buscar prato..."
              value={search}
              onChange={(e)=>dispatch(setSearch(e.target.value))}
            />
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({isActive})=> isActive ? "active" : undefined}>Cardápio</NavLink>
          <button className="btn btn-outline" onClick={()=>navigate("/cart")}>
            Carrinho <span className="badge">{totalQty}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

function ProductCard({ product }){
  const dispatch = useDispatch();
  return (
    <div className="card">
      <img src={product.image} alt={product.name} />
      <div className="card-body">
        <div className="title">{product.name}</div>
        <div className="muted">{product.description}</div>
        <div className="price">R$ {product.price.toFixed(2)}</div>
        <div className="card-actions">
          <button className="btn btn-primary" onClick={()=>dispatch(addToCart(product))}>
            Adicionar
          </button>
          <Link className="btn btn-outline" to="/cart">Ver carrinho</Link>
        </div>
      </div>
    </div>
  );
}

function HomePage(){
  const search = useSelector((s)=>s.cart.search.toLowerCase());
  const filtered = PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search)
  );
  return (
    <div className="container">
      <div className="grid">
        {filtered.length === 0 && <div className="empty">Nenhum item encontrado.</div>}
        {filtered.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}

function CartItem({ item }){
  const dispatch = useDispatch();
  return (
    <div className="item">
      <img src={item.image} alt={item.name} style={{width:64, height:64, borderRadius:12, objectFit:"cover"}} />
      <div>
        <div style={{fontWeight:800}}>{item.name}</div>
        <div className="muted">R$ {item.price.toFixed(2)} un.</div>
      </div>
      <div className="qty">
        <button onClick={()=>dispatch(decrease(item.id))}>-</button>
        <span style={{minWidth:20, textAlign:"center"}}>{item.qty}</span>
        <button onClick={()=>dispatch(increase(item.id))}>+</button>
        <button className="btn btn-outline" onClick={()=>dispatch(removeFromCart(item.id))}>Remover</button>
      </div>
    </div>
  );
}

function CartPage(){
  const items = useSelector(selectItemsArray);
  const total = useSelector(selectTotal);
  const dispatch = useDispatch();
  return (
    <div className="container cart">
      <section className="panel">
        <h2 style={{marginTop:0}}>Seu Carrinho</h2>
        {items.length === 0 ? (
          <div className="empty">Seu carrinho está vazio. Volte ao cardápio para adicionar itens.</div>
        ) : (
          items.map((it)=> <CartItem key={it.id} item={it} />)
        )}
      </section>
      <aside className="panel">
        <h3 style={{marginTop:0}}>Resumo</h3>
        <div className="summary">
          <div className="summary-row"><span>Itens</span><span>{items.reduce((a,i)=>a+i.qty,0)}</span></div>
          <div className="summary-row"><span>Subtotal</span><span>R$ {total.toFixed(2)}</span></div>
          <div className="summary-row"><span>Entrega</span><span>R$ 0,00</span></div>
          <div className="summary-row total"><span>Total</span><span>R$ {total.toFixed(2)}</span></div>
          <button className="btn btn-primary" disabled={items.length===0} onClick={()=>dispatch(clearCart())}>Finalizar compra</button>
        </div>
      </aside>
    </div>
  );
}

function Footer(){
  return <footer className="footer">© {new Date().getFullYear()} efood — projeto demonstrativo.</footer>;
}

function App(){
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <App />
  </Provider>
);
