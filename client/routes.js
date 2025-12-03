// /client/routes.js
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';

FlowRouter.route('/', {
  name: 'home'
});

FlowRouter.route('/chat', {
  name: 'chat'
});

FlowRouter.route('/perfil', {
  name: 'perfil'
});
