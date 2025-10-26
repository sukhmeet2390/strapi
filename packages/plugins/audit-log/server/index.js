'use strict';

const register = require('./register');
const bootstrap = require('./bootstrap');
const config = require('./config');
const routes = require('./routes');
const controllers = require('./controllers');
const contentTypes = require('./content-types');
const services = require('./services');
const policies = require('./policies');

module.exports = () => ({
  register,
  bootstrap,
  config,
  routes,
  controllers,
  contentTypes,
  services,
  policies,
});
