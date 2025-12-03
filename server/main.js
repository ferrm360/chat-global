// /server/main.js
import { Meteor } from 'meteor/meteor';
import '/server/publications.js'; 
import '/lib/messages.js';        
Meteor.startup(() => {
  console.log("Servidor Meteor iniciado: chat-global listo.");
});
