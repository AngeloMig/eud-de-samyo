// Local visual prototype only. No Shopify cart, checkout or storage writes.
const prices={1:515,2:960,5:2100,10:3065};
const $=id=>document.getElementById(id),money=(n,cents=true)=>'₱'+n.toLocaleString('en-PH',{minimumFractionDigits:cents?2:0,maximumFractionDigits:2});
let selectedSize=1,cartSize=1,quantity=2,count=3,dismissed=false;
const drawer=$('previewDrawer'),panel=drawer.querySelector('[role=dialog]');
function render(){
  const subtotal=prices[cartSize]*quantity;
  $('headerCount').textContent=quantity;$('bagCount').textContent=quantity;$('quantity').textContent=quantity;
  $('bagSize').textContent=cartSize+' ml';$('linePrice').textContent=money(subtotal);$('subtotal').textContent=money(subtotal);
  $('minus').disabled=quantity<=1;$('plus').disabled=quantity>=9;
  $('vialItem').hidden=!quantity;$('addedNote').hidden=!quantity;$('emptyBag').hidden=!!quantity;$('bagFooter').hidden=!quantity;
  $('setOffer').hidden=!quantity||cartSize>2||dismissed;
  const discount=count===3?.26:.30,paid=Math.round(prices[cartSize]*(1-discount)*100)/100;
  $('trioSize').textContent=`3 × ${cartSize} ml · 3 scents`;$('sixSize').textContent=`6 × ${cartSize} ml · 6 scents`;
  $('priceContext').textContent=`Your Sauvage ${cartSize} ml in a ${count===3?'trio':'six'}`;
  $('soloPrice').textContent=money(prices[cartSize],false);$('bundlePrice').textContent=money(paid);$('vialSaving').textContent=`Save ${money(prices[cartSize]-paid)} on this vial`;
  $('buildSet').href=`vial-picker.html?set=${count}x${cartSize}&scent=dior-sauvage-eau-de-parfum`;
  $('shippingText').textContent=subtotal>=10000?'Free standard delivery unlocked':`${money(10000-subtotal)} away from free standard delivery`;
  $('shippingFill').style.setProperty('--progress',Math.min(100,subtotal/100)+'%');
}
function open(){drawer.inert=false;drawer.classList.add('is-open');$('previewSite').inert=true;document.body.classList.add('bag-open');panel.focus();}
function close(){drawer.classList.remove('is-open');drawer.inert=true;$('previewSite').inert=false;document.body.classList.remove('bag-open');$('addVial').focus();}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',close));
$('openBag').addEventListener('click',open);
$('addVial').addEventListener('click',()=>{cartSize=selectedSize;quantity=1;dismissed=false;$('previewAction').hidden=true;render();open()});
document.querySelectorAll('input[name=size]').forEach(input=>input.addEventListener('change',()=>{selectedSize=Number(input.value);$('productPrice').textContent=money(prices[selectedSize])}));
document.querySelectorAll('input[name=set]').forEach(input=>input.addEventListener('change',()=>{count=Number(input.value);render()}));
$('plus').addEventListener('click',()=>{quantity=Math.min(9,quantity+1);render()});
$('minus').addEventListener('click',()=>{quantity=Math.max(1,quantity-1);render()});
$('removeVial').addEventListener('click',()=>{quantity=0;render();drawer.querySelector('.empty-shop').focus()});
$('dismissOffer').addEventListener('click',()=>{dismissed=true;render();$('checkout').focus()});
for(const id of ['checkout','viewBag'])$(id).addEventListener('click',()=>{$('previewAction').textContent='Preview only. No order has been placed.';$('previewAction').hidden=false});
drawer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();return}if(e.key!=='Tab')return;const focusable=[...panel.querySelectorAll('a[href],button:not([disabled]),input')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]'));const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel)){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}});
render();open();
