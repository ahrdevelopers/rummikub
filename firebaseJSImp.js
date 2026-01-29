
var functionsInst;
var firestoreDB;
var privateGameListenersByRoomPath = {};

function JSFacebookLoginImp(transID) {
	let provider = new firebase.auth.FacebookAuthProvider();

	firebase.auth().signInWithPopup(provider).then(function(data) {
		var resWrap = {};
		resWrap.TransactionID = transID;
		resWrap.ErrorJSON = '';
		resWrap.ResultJSON = JSON.stringify(data.user);

		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	}).catch(function(error) {
		var resWrap = {};
		resWrap.TransactionID = transID;
		resWrap.ResultJSON = '';
		resWrap.ErrorJSON = JSON.stringify(error);
		
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});

}

function JSEmailSignUpImp(transID, email, password){
	
	firebase.auth().createUserWithEmailAndPassword(email, password).then(function(data) {

		var resWrap = {};
		resWrap.TransactionID = transID;
		resWrap.ErrorJSON = '';
		resWrap.ResultJSON = JSON.stringify(data.user);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));

	}).catch(function(error) {
		
		var resWrap = {};
		resWrap.TransactionID = transID;
		resWrap.ResultJSON = '';
		resWrap.ErrorJSON = JSON.stringify(error);
		
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function JSEmailSignInImp(transID, email, password){
	
	firebase.auth().signInWithEmailAndPassword(email, password).then(function(data) {

		var resWrap = {};
		resWrap.TransactionID = transID;
		resWrap.ErrorJSON = '';
		resWrap.ResultJSON = JSON.stringify(data.user);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));

	}).catch(function(error) {
		
		var resWrap = {};
		resWrap.TransactionID = transID;
		resWrap.ResultJSON = '';
		
		resWrap.ErrorJSON = JSON.stringify(error);
		
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function JSLogoutImp(){
	firebase.auth().signOut();
}

function JSExecuteCloudFunctionImp (transID, funcName, parametersJSON){
	
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	
	var funcInst = functionsInst.httpsCallable(funcName);
	
	var parameters = JSON.parse(parametersJSON);
	funcInst(parameters).then(function(result) {
		resWrap.ResultJSON = result.data;
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	}).catch(function (error){
		resWrap.ErrorJSON = JSON.stringify(error);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function JSGetObjectFieldFromPathImp (transID, docPath, fieldName){
	
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	resWrap.ResultObject = null;
	
	firestoreDB.doc(docPath).get().then((snapshot) => {
		if(snapshot.data()[fieldName] !== undefined) {
			resWrap.ResultJSON = JSON.stringify(snapshot.data()[fieldName]);
			resWrap.ResultObject = snapshot.data()[fieldName];
		} else {
			resWrap.ResultJSON = "";
			resWrap.ResultObject = null;
		}
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	}).catch((error) => {
		resWrap.ErrorJSON = JSON.stringify(error);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function JSGetObjectImp(transID, docPath) {
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	resWrap.ResultObject = null;

	firestoreDB.doc(docPath).get().then((snapshot) => {
		if(snapshot.exists) {
			resWrap.ResultJSON = JSON.stringify(snapshot.data());
			resWrap.ResultObject = snapshot.data();
		} else {
			resWrap.ResultJSON = "";
			resWrap.ResultObject = null;
		}
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	}).catch((error) => {
		resWrap.ErrorJSON = JSON.stringify(error);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function JSQueryCollectionImp(transID, collection, fieldPath, queryValue, queryLimit) {
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	resWrap.ResultObject = null;

	firestoreDB.collection(collection).where(fieldPath, "==", queryValue).limit(queryLimit).get().then((querySnapshot) => {
		if(!querySnapshot.empty) {
			resWrap.ResultObject = {};
			if(queryLimit > 1) {
				querySnapshot.forEach(function(doc) {
					resWrap.ResultObject[doc.id] = doc.data();
				});
			} else {
				querySnapshot.forEach(function(doc) {
					resWrap.ResultObject = doc.data();
				});
			}
			resWrap.ResultJSON = JSON.stringify(resWrap.ResultObject);
			unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
		} else {
			resWrap.ErrorJSON = "No documents found in collection " + collection + " with field " + fieldPath + " equal to " + queryValue;
			unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
		}
	}).catch((error) => {
		resWrap.ErrorJSON = JSON.stringify(error);
		console.log("!@! error: " + resWrap.ErrorJSON);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function PrivateGameRoomRemoved(roomName) {
	var eventResult = {};
	eventResult.RoomName = roomName;
	var resWrap = {};
	resWrap.TransactionID = -1;
	resWrap.ResultJSON = JSON.stringify(eventResult);
	resWrap.ErrorJSON = "";
	unityInstance.SendMessage('DatabaseMaster', 'JSdPrivateGameRemovedListenerCallback', JSON.stringify(resWrap));
}

function JSSetPrivateGameRemovedListenerImp(roomPath, doAdd, userID){
	if(doAdd) {
		if(privateGameListenersByRoomPath[roomPath] === undefined) {
			privateGameListenersByRoomPath[roomPath] = 
			firestoreDB.collection(roomPath.substring(0, roomPath.lastIndexOf("/"))).where("RoomName", "==", roomPath.substring(roomPath.lastIndexOf("/") + 1, roomPath.length)).onSnapshot((snapshot) => {
				snapshot.docChanges().forEach(function(change) {
					if (change.type === "added") {
					}
					if (change.type === "modified") {
						const playersArray = change.doc.data().PlayersArray;
						var playerExists = false;
						for(let i in playersArray) {
							if(playersArray[i] === userID) {
								playerExists = true;
								break;
							}
						}
						if(!playerExists) {
							PrivateGameRoomRemoved(change.doc.id);
						}
					}
					if (change.type === "removed") {
						PrivateGameRoomRemoved(change.doc.id);
					}
				});
			});
		}
	} else {
		privateGameListenersByRoomPath[roomPath]();
	}
}

function JSSetObjectJSONImp(transID, objectPath, objectJSON, isPush) {
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	let obj = JSON.parse(objectJSON);
	if(isPush) {
		firestoreDB.collection(objectPath).add(obj).then((addedSnapshot) => {
			unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
		}).catch((error) => {
			resWrap.ErrorJSON = JSON.stringify(error);
			unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
		});
	} else {
		firestoreDB.doc(objectPath).set(obj).then((modifiedSnapshot) => {
			unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
		}).catch((error) => {
			resWrap.ErrorJSON = JSON.stringify(error);
			unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
		});
	}
}

function JSUpdateObjectJSONImp(transID, objectPath, objectJSON, incrementKeyValuePairsJSON) {
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	let updateObj = JSON.parse(objectJSON);
	if(incrementKeyValuePairsJSON !== undefined && incrementKeyValuePairsJSON.length > 0) {
		let incrementKeyValuePairsObj = JSON.parse(incrementKeyValuePairsJSON);
		for(let i in incrementKeyValuePairsObj) {
			updateObj[i] = firebase.firestore.FieldValue.increment(incrementKeyValuePairsObj[i]);
		}
	}	

	firestoreDB.doc(objectPath).update(updateObj).then((updatedSnapshot) => {
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	}).catch((error) => {
		resWrap.ErrorJSON = JSON.stringify(error);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function JSGetShopProductsImp(transID, shopProductsPath) {
	var resWrap = {};
	resWrap.TransactionID = transID;
	resWrap.ResultJSON = "";
	resWrap.ErrorJSON = "";
	firestoreDB.collection(shopProductsPath).get().then((productSnapshots) => {
		let Products = [];
		productSnapshots.forEach((productSnapshot) => {
			const productData = productSnapshot.data();
			productData.CurrencyKeys = [];
			productData.CurrencyValues = [];
			for(let i in productData.Currency) {
				productData.CurrencyKeys.push(i);
				productData.CurrencyValues.push(productData.Currency[i]);
			}
			Products.push(productData);
		});
		const productsWrap = {};
		productsWrap.Products = Products;
		resWrap.ResultJSON = JSON.stringify(productsWrap);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	}).catch((error) => {
		resWrap.ErrorJSON = JSON.stringify(error);
		unityInstance.SendMessage('DatabaseMaster', 'WebGLCallbackJS', JSON.stringify(resWrap));
	});
}

function FirebaseFuncInit(){
	functionsInst = firebase.functions();
	firestoreDB = firebase.firestore();
}
