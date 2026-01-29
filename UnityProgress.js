var ellipsisInterval,
    tipsInterval;

var tips = ["Press and hold the left tile of a set/run.<br>It will attach the rest of the group's tiles",
            "Pressing the '789' or '777' buttons arranges the tiles<br>on your rack by runs or sets",
            'Create game tables, with turn time and bet amount<br>of your choice by pressing the "Create Game" option', 
            'You can change your name and avatar<br>in the "Avatar" screen',
            'Connecting with Facebook is the best way<br>to play with your friends'];

function UnityProgress(gameContainer, progress) {
  if(!gameContainer.loadingSpinner) {
    gameContainer.loadingSpinner = document.createElement("img");
    gameContainer.loadingSpinner.src = "./img/spinner.png";
    gameContainer.loadingSpinner.className = "loadingSpinner spinning";
    gameContainer.appendChild(gameContainer.loadingSpinner);

    gameContainer.tips = document.createElement("div");
    gameContainer.tips.className = "textObject tips";
    gameContainer.appendChild(gameContainer.tips);

    var paypalPopup = document.createElement("div");
    paypalPopup.id = "paypalPopup";
    paypalPopup.style.display = "none";
    gameContainer.appendChild(paypalPopup);

    var paypalPopupTitle = document.createElement("p");
    paypalPopupTitle.style.margin = "0px 0px 30px 0px";
    paypalPopupTitle.innerHTML = "Choose your payment method:";
    paypalPopupTitle.className = "paypalPopupText";
    paypalPopup.appendChild(paypalPopupTitle);

    var paypalButtonContainer = document.createElement("div");
    paypalButtonContainer.id = "paypalButtonContainer";
    paypalPopup.appendChild(paypalButtonContainer);

    var paypalProcessingContainer = document.createElement("p");
    paypalProcessingContainer.id = "paypalProcessingContainer";
    paypalProcessingContainer.style.visibility = "hidden";
    paypalProcessingContainer.style.margin = "10px 0px 50px 0px";
    paypalProcessingContainer.className = "paypalPopupText";
    paypalProcessingContainer.innerHTML = "Processing...";
    paypalPopup.appendChild(paypalProcessingContainer);

    var paypalCloseButton = document.createElement("div");
    paypalCloseButton.id = "paypalCloseButton";
    paypalCloseButton.onclick = function() {
      paypalClear();
      window.unityInstance.SendMessage("WebGLListener", "PaypalPurchaseCanceled");
    }
    paypalPopup.appendChild(paypalCloseButton);
  }
  
  if (!gameContainer.progressBarEmpty) {
    gameContainer.progressBarEmpty = document.createElement("div");
    gameContainer.progressBarEmpty.className = "progressBarEmpty";

    gameContainer.progressBarEmpty.full = document.createElement("div");
    gameContainer.progressBarEmpty.full.className = "progressBarFull";
    gameContainer.progressBarEmpty.appendChild(gameContainer.progressBarEmpty.full);
    gameContainer.appendChild(gameContainer.progressBarEmpty);

    var tipsCounter = Math.floor(Math.random() * tips.length);
    var SetTipText = function() {
      gameContainer.tips.innerHTML = "Tip:&nbsp&nbsp" + tips[tipsCounter];
      tipsCounter = (tipsCounter + 1) % tips.length;
    }
    SetTipText();
    tipsInterval = setInterval(SetTipText, 10000);
  }

  gameContainer.progressBarEmpty.full.style.width = (100 * progress) + "%";
  if (progress == 1){
    gameContainer.progressBarEmpty.style.display = gameContainer.tips.style.display = gameContainer.loadingSpinner.style.display = "none";
    if(tipsInterval != undefined){
      clearInterval(tipsInterval);
    }
  }
}
