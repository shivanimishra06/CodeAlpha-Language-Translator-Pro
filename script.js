// ======================================
// AI Translator Pro
// Part 1
// ======================================

// Elements

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");

const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");

const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");

const clearBtn = document.getElementById("clearBtn");

const themeBtn = document.getElementById("themeBtn");

const loader = document.querySelector(".loaderContainer");

const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");

const charCount = document.getElementById("charCount");
const wordCount = document.getElementById("wordCount");

const totalTranslations = document.getElementById("totalTranslations");
const todayCount = document.getElementById("todayCount");


// ======================================
// Character Counter
// ======================================

inputText.addEventListener("input",()=>{

charCount.textContent=inputText.value.length;

let words=inputText.value.trim();

if(words===""){

wordCount.textContent=0;

}else{

wordCount.textContent=words.split(/\s+/).length;

}

});


// ======================================
// Toast
// ======================================

function showToast(message){

toast.style.display="flex";

toastText.innerHTML=message;

setTimeout(()=>{

toast.style.display="none";

},2500);

}


// ======================================
// Theme
// ======================================

if(localStorage.getItem("theme")=="dark"){

document.body.classList.add("dark");

}

themeBtn.onclick=()=>{

document.body.classList.toggle("dark");

if(document.body.classList.contains("dark")){

localStorage.setItem("theme","dark");

}else{

localStorage.setItem("theme","light");

}

};


// ======================================
// Swap Language
// ======================================

swapBtn.onclick=()=>{

let temp=sourceLang.value;

sourceLang.value=targetLang.value;

targetLang.value=temp;

let txt=inputText.value;

inputText.value=outputText.value;

outputText.value=txt;

showToast("Languages Swapped");

};


// ======================================
// Copy
// ======================================

copyBtn.onclick=()=>{

if(outputText.value=="") return;

navigator.clipboard.writeText(outputText.value);

showToast("Copied Successfully");

};


// ======================================
// Speak
// ======================================

speakBtn.onclick=()=>{

if(outputText.value=="") return;

let speech=new SpeechSynthesisUtterance(outputText.value);

speech.lang=targetLang.value;

speechSynthesis.speak(speech);

};


// ======================================
// Clear
// ======================================

clearBtn.onclick=()=>{

inputText.value="";

outputText.value="";

charCount.textContent=0;

wordCount.textContent=0;

showToast("Text Cleared");

};
// ======================================
// Translation API
// ======================================

translateBtn.addEventListener("click", translateText);

document.addEventListener("keydown",(e)=>{

if(e.ctrlKey && e.key==="Enter"){

translateText();

}

});

async function translateText(){

if(inputText.value.trim()==""){

showToast("Please enter some text");

return;

}

loader.style.display="flex";

translateBtn.disabled=true;

try{

const url=`https://api.mymemory.translated.net/get?q=${encodeURIComponent(inputText.value)}&langpair=${sourceLang.value}|${targetLang.value}`;

const response=await fetch(url);

const data=await response.json();

typeWriter(data.responseData.translatedText);

saveHistory(inputText.value,data.responseData.translatedText);

updateStats();

showToast("Translation Successful");

}catch(error){

outputText.value="Translation Failed!";

showToast("API Error");

}

loader.style.display="none";

translateBtn.disabled=false;

}


// ======================================
// Type Writer Effect
// ======================================

function typeWriter(text){

outputText.value="";

let i=0;

const typing=setInterval(()=>{

outputText.value+=text.charAt(i);

i++;

if(i>=text.length){

clearInterval(typing);

}

},20);

}


// ======================================
// Translation Statistics
// ======================================

function updateStats(){

let total=localStorage.getItem("totalTranslations");

if(total==null){

total=0;

}

total++;

localStorage.setItem("totalTranslations",total);

totalTranslations.innerHTML=total;



let today=localStorage.getItem("todayTranslations");

if(today==null){

today=0;

}

today++;

localStorage.setItem("todayTranslations",today);

todayCount.innerHTML=today;

}


// Load Stats

window.addEventListener("load",()=>{

totalTranslations.innerHTML=localStorage.getItem("totalTranslations") || 0;

todayCount.innerHTML=localStorage.getItem("todayTranslations") || 0;

});


// ======================================
// Translation History
// ======================================

const historyList=document.getElementById("historyList");

function saveHistory(original,translated){

let history=JSON.parse(localStorage.getItem("history")) || [];

history.unshift({

original,

translated

});

localStorage.setItem("history",JSON.stringify(history));

loadHistory();

}

function loadHistory(){

let history=JSON.parse(localStorage.getItem("history")) || [];

historyList.innerHTML="";

history.forEach(item=>{

historyList.innerHTML+=`

<div class="historyItem">

<b>${item.original}</b>

<hr>

${item.translated}

</div>

`;

});

}

loadHistory();
// ======================================
// Voice Recognition
// ======================================

const micBtn = document.getElementById("micBtn");

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();

recognition.lang = "en-US";
recognition.interimResults = false;
recognition.continuous = false;

micBtn.onclick = () => {

recognition.start();

showToast("🎤 Listening...");

};

recognition.onresult = (event) => {

inputText.value = event.results[0][0].transcript;

charCount.textContent = inputText.value.length;

wordCount.textContent = inputText.value.trim().split(/\s+/).length;

showToast("Voice Captured");

};

recognition.onerror = () => {

showToast("Microphone Error");

};

}else{

micBtn.style.display="none";

}


// ======================================
// Favourite Translation
// ======================================

const favoriteOutput = document.getElementById("favoriteOutput");

const favoriteList = document.getElementById("favoriteList");

const favoriteCount = document.getElementById("favoriteCount");

favoriteOutput.onclick = () => {

if(outputText.value=="") return;

let fav = JSON.parse(localStorage.getItem("favorites")) || [];

fav.unshift({

original:inputText.value,

translated:outputText.value

});

localStorage.setItem("favorites",JSON.stringify(fav));

showToast("Added to Favourite");

loadFavorites();

};


function loadFavorites(){

let fav = JSON.parse(localStorage.getItem("favorites")) || [];

favoriteCount.innerHTML=fav.length;

favoriteList.innerHTML="";

if(fav.length==0){

favoriteList.innerHTML="<p class='emptyFavorite'>No favourite translations.</p>";

return;

}

fav.forEach(item=>{

favoriteList.innerHTML += `

<div class="favoriteItem">

<b>${item.original}</b>

<hr>

${item.translated}

</div>

`;

});

}

loadFavorites();


// ======================================
// Download TXT
// ======================================

const txtBtn=document.getElementById("txtBtn");

txtBtn.onclick=()=>{

if(outputText.value=="") return;

const blob=new Blob([outputText.value],{type:"text/plain"});

const a=document.createElement("a");

a.href=URL.createObjectURL(blob);

a.download="translation.txt";

a.click();

showToast("TXT Downloaded");

};


// ======================================
// Share
// ======================================

const shareBtn=document.getElementById("shareBtn");

shareBtn.onclick=async()=>{

if(outputText.value=="") return;

if(navigator.share){

await navigator.share({

title:"AI Translator",

text:outputText.value

});

}else{

showToast("Sharing Not Supported");

}

};


// ======================================
// AI Assistant
// ======================================

const aiAssistant=document.getElementById("aiAssistant");

const assistantPanel=document.getElementById("assistantPanel");

const closeAssistant=document.getElementById("closeAssistant");

aiAssistant.onclick=()=>{

assistantPanel.style.display="block";

}

closeAssistant.onclick=()=>{

assistantPanel.style.display="none";

};


// ======================================
// Clear History
// ======================================

document.getElementById("clearHistory").onclick=()=>{

localStorage.removeItem("history");

loadHistory();

showToast("History Cleared");

};


// ======================================
// Clear Favourites
// ======================================

document.getElementById("clearFavorites").onclick=()=>{

localStorage.removeItem("favorites");

loadFavorites();

showToast("Favourites Cleared");

};
// ======================================
// Save as PDF
// ======================================

const pdfBtn = document.getElementById("pdfBtn");

pdfBtn.onclick = () => {

    if (outputText.value == "") {
        showToast("Nothing to save");
        return;
    }

    const win = window.open("", "_blank");

    win.document.write(`
    <html>
    <head>
        <title>AI Translator PDF</title>
        <style>
            body{
                font-family:Arial;
                padding:40px;
                line-height:1.8;
            }
            h1{
                color:#4F46E5;
            }
            hr{
                margin:20px 0;
            }
        </style>
    </head>
    <body>

    <h1>AI Translator Pro</h1>

    <hr>

    <h3>Original Text</h3>

    <p>${inputText.value}</p>

    <h3>Translated Text</h3>

    <p>${outputText.value}</p>

    <hr>

    <p>Generated on : ${new Date().toLocaleString()}</p>

    </body>
    </html>
    `);

    win.document.close();

    win.print();

};


// ======================================
// Auto Dark Mode
// ======================================

if(window.matchMedia("(prefers-color-scheme: dark)").matches){

document.body.classList.add("dark");

}


// ======================================
// Theme Icon Change
// ======================================

function updateThemeIcon(){

if(document.body.classList.contains("dark")){

themeBtn.innerHTML='<i class="fa-solid fa-sun"></i>';

}else{

themeBtn.innerHTML='<i class="fa-solid fa-moon"></i>';

}

}

updateThemeIcon();

themeBtn.addEventListener("click",updateThemeIcon);


// ======================================
// Download Button Shortcut
// ======================================

const downloadBtn=document.getElementById("downloadBtn");

downloadBtn.onclick=()=>{

txtBtn.click();

};


// ======================================
// Enter Animation
// ======================================

window.onload=()=>{

document.querySelector(".container").style.opacity="0";

document.querySelector(".container").style.transform="translateY(40px)";

setTimeout(()=>{

document.querySelector(".container").style.transition="1s";

document.querySelector(".container").style.opacity="1";

document.querySelector(".container").style.transform="translateY(0px)";

},200);

};


// ======================================
// Welcome Toast
// ======================================

setTimeout(()=>{

showToast("🤖 Welcome to AI Translator Pro");

},1000);


// ======================================
// Auto Resize Textarea
// ======================================

inputText.addEventListener("input",()=>{

inputText.style.height="auto";

inputText.style.height=inputText.scrollHeight+"px";

});


// ======================================
// Footer Year
// ======================================

console.log("AI Translator Pro © " + new Date().getFullYear());


// ======================================
// End of Project
// ======================================