"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/@rails/actioncable/src/adapters.js
  var adapters_default;
  var init_adapters = __esm({
    "node_modules/@rails/actioncable/src/adapters.js"() {
      adapters_default = {
        logger: typeof console !== "undefined" ? console : void 0,
        WebSocket: typeof WebSocket !== "undefined" ? WebSocket : void 0
      };
    }
  });

  // node_modules/@rails/actioncable/src/logger.js
  var logger_default;
  var init_logger = __esm({
    "node_modules/@rails/actioncable/src/logger.js"() {
      init_adapters();
      logger_default = {
        log(...messages) {
          if (this.enabled) {
            messages.push(Date.now());
            adapters_default.logger.log("[ActionCable]", ...messages);
          }
        }
      };
    }
  });

  // node_modules/@rails/actioncable/src/connection_monitor.js
  var now, secondsSince, ConnectionMonitor, connection_monitor_default;
  var init_connection_monitor = __esm({
    "node_modules/@rails/actioncable/src/connection_monitor.js"() {
      init_logger();
      now = () => (/* @__PURE__ */ new Date()).getTime();
      secondsSince = (time) => (now() - time) / 1e3;
      ConnectionMonitor = class {
        constructor(connection) {
          this.visibilityDidChange = this.visibilityDidChange.bind(this);
          this.connection = connection;
          this.reconnectAttempts = 0;
        }
        start() {
          if (!this.isRunning()) {
            this.startedAt = now();
            delete this.stoppedAt;
            this.startPolling();
            addEventListener("visibilitychange", this.visibilityDidChange);
            logger_default.log(`ConnectionMonitor started. stale threshold = ${this.constructor.staleThreshold} s`);
          }
        }
        stop() {
          if (this.isRunning()) {
            this.stoppedAt = now();
            this.stopPolling();
            removeEventListener("visibilitychange", this.visibilityDidChange);
            logger_default.log("ConnectionMonitor stopped");
          }
        }
        isRunning() {
          return this.startedAt && !this.stoppedAt;
        }
        recordPing() {
          this.pingedAt = now();
        }
        recordConnect() {
          this.reconnectAttempts = 0;
          this.recordPing();
          delete this.disconnectedAt;
          logger_default.log("ConnectionMonitor recorded connect");
        }
        recordDisconnect() {
          this.disconnectedAt = now();
          logger_default.log("ConnectionMonitor recorded disconnect");
        }
        // Private
        startPolling() {
          this.stopPolling();
          this.poll();
        }
        stopPolling() {
          clearTimeout(this.pollTimeout);
        }
        poll() {
          this.pollTimeout = setTimeout(
            () => {
              this.reconnectIfStale();
              this.poll();
            },
            this.getPollInterval()
          );
        }
        getPollInterval() {
          const { staleThreshold, reconnectionBackoffRate } = this.constructor;
          const backoff = Math.pow(1 + reconnectionBackoffRate, Math.min(this.reconnectAttempts, 10));
          const jitterMax = this.reconnectAttempts === 0 ? 1 : reconnectionBackoffRate;
          const jitter = jitterMax * Math.random();
          return staleThreshold * 1e3 * backoff * (1 + jitter);
        }
        reconnectIfStale() {
          if (this.connectionIsStale()) {
            logger_default.log(`ConnectionMonitor detected stale connection. reconnectAttempts = ${this.reconnectAttempts}, time stale = ${secondsSince(this.refreshedAt)} s, stale threshold = ${this.constructor.staleThreshold} s`);
            this.reconnectAttempts++;
            if (this.disconnectedRecently()) {
              logger_default.log(`ConnectionMonitor skipping reopening recent disconnect. time disconnected = ${secondsSince(this.disconnectedAt)} s`);
            } else {
              logger_default.log("ConnectionMonitor reopening");
              this.connection.reopen();
            }
          }
        }
        get refreshedAt() {
          return this.pingedAt ? this.pingedAt : this.startedAt;
        }
        connectionIsStale() {
          return secondsSince(this.refreshedAt) > this.constructor.staleThreshold;
        }
        disconnectedRecently() {
          return this.disconnectedAt && secondsSince(this.disconnectedAt) < this.constructor.staleThreshold;
        }
        visibilityDidChange() {
          if (document.visibilityState === "visible") {
            setTimeout(
              () => {
                if (this.connectionIsStale() || !this.connection.isOpen()) {
                  logger_default.log(`ConnectionMonitor reopening stale connection on visibilitychange. visibilityState = ${document.visibilityState}`);
                  this.connection.reopen();
                }
              },
              200
            );
          }
        }
      };
      ConnectionMonitor.staleThreshold = 6;
      ConnectionMonitor.reconnectionBackoffRate = 0.15;
      connection_monitor_default = ConnectionMonitor;
    }
  });

  // node_modules/@rails/actioncable/src/internal.js
  var internal_default;
  var init_internal = __esm({
    "node_modules/@rails/actioncable/src/internal.js"() {
      internal_default = {
        "message_types": {
          "welcome": "welcome",
          "disconnect": "disconnect",
          "ping": "ping",
          "confirmation": "confirm_subscription",
          "rejection": "reject_subscription"
        },
        "disconnect_reasons": {
          "unauthorized": "unauthorized",
          "invalid_request": "invalid_request",
          "server_restart": "server_restart",
          "remote": "remote"
        },
        "default_mount_path": "/cable",
        "protocols": [
          "actioncable-v1-json",
          "actioncable-unsupported"
        ]
      };
    }
  });

  // node_modules/@rails/actioncable/src/connection.js
  var message_types, protocols, supportedProtocols, indexOf, Connection, connection_default;
  var init_connection = __esm({
    "node_modules/@rails/actioncable/src/connection.js"() {
      init_adapters();
      init_connection_monitor();
      init_internal();
      init_logger();
      ({ message_types, protocols } = internal_default);
      supportedProtocols = protocols.slice(0, protocols.length - 1);
      indexOf = [].indexOf;
      Connection = class {
        constructor(consumer3) {
          this.open = this.open.bind(this);
          this.consumer = consumer3;
          this.subscriptions = this.consumer.subscriptions;
          this.monitor = new connection_monitor_default(this);
          this.disconnected = true;
        }
        send(data) {
          if (this.isOpen()) {
            this.webSocket.send(JSON.stringify(data));
            return true;
          } else {
            return false;
          }
        }
        open() {
          if (this.isActive()) {
            logger_default.log(`Attempted to open WebSocket, but existing socket is ${this.getState()}`);
            return false;
          } else {
            const socketProtocols = [...protocols, ...this.consumer.subprotocols || []];
            logger_default.log(`Opening WebSocket, current state is ${this.getState()}, subprotocols: ${socketProtocols}`);
            if (this.webSocket) {
              this.uninstallEventHandlers();
            }
            this.webSocket = new adapters_default.WebSocket(this.consumer.url, socketProtocols);
            this.installEventHandlers();
            this.monitor.start();
            return true;
          }
        }
        close({ allowReconnect } = { allowReconnect: true }) {
          if (!allowReconnect) {
            this.monitor.stop();
          }
          if (this.isOpen()) {
            return this.webSocket.close();
          }
        }
        reopen() {
          logger_default.log(`Reopening WebSocket, current state is ${this.getState()}`);
          if (this.isActive()) {
            try {
              return this.close();
            } catch (error2) {
              logger_default.log("Failed to reopen WebSocket", error2);
            } finally {
              logger_default.log(`Reopening WebSocket in ${this.constructor.reopenDelay}ms`);
              setTimeout(this.open, this.constructor.reopenDelay);
            }
          } else {
            return this.open();
          }
        }
        getProtocol() {
          if (this.webSocket) {
            return this.webSocket.protocol;
          }
        }
        isOpen() {
          return this.isState("open");
        }
        isActive() {
          return this.isState("open", "connecting");
        }
        triedToReconnect() {
          return this.monitor.reconnectAttempts > 0;
        }
        // Private
        isProtocolSupported() {
          return indexOf.call(supportedProtocols, this.getProtocol()) >= 0;
        }
        isState(...states) {
          return indexOf.call(states, this.getState()) >= 0;
        }
        getState() {
          if (this.webSocket) {
            for (let state in adapters_default.WebSocket) {
              if (adapters_default.WebSocket[state] === this.webSocket.readyState) {
                return state.toLowerCase();
              }
            }
          }
          return null;
        }
        installEventHandlers() {
          for (let eventName in this.events) {
            const handler = this.events[eventName].bind(this);
            this.webSocket[`on${eventName}`] = handler;
          }
        }
        uninstallEventHandlers() {
          for (let eventName in this.events) {
            this.webSocket[`on${eventName}`] = function() {
            };
          }
        }
      };
      Connection.reopenDelay = 500;
      Connection.prototype.events = {
        message(event) {
          if (!this.isProtocolSupported()) {
            return;
          }
          const { identifier, message, reason, reconnect, type } = JSON.parse(event.data);
          switch (type) {
            case message_types.welcome:
              if (this.triedToReconnect()) {
                this.reconnectAttempted = true;
              }
              this.monitor.recordConnect();
              return this.subscriptions.reload();
            case message_types.disconnect:
              logger_default.log(`Disconnecting. Reason: ${reason}`);
              return this.close({ allowReconnect: reconnect });
            case message_types.ping:
              return this.monitor.recordPing();
            case message_types.confirmation:
              this.subscriptions.confirmSubscription(identifier);
              if (this.reconnectAttempted) {
                this.reconnectAttempted = false;
                return this.subscriptions.notify(identifier, "connected", { reconnected: true });
              } else {
                return this.subscriptions.notify(identifier, "connected", { reconnected: false });
              }
            case message_types.rejection:
              return this.subscriptions.reject(identifier);
            default:
              return this.subscriptions.notify(identifier, "received", message);
          }
        },
        open() {
          logger_default.log(`WebSocket onopen event, using '${this.getProtocol()}' subprotocol`);
          this.disconnected = false;
          if (!this.isProtocolSupported()) {
            logger_default.log("Protocol is unsupported. Stopping monitor and disconnecting.");
            return this.close({ allowReconnect: false });
          }
        },
        close(event) {
          logger_default.log("WebSocket onclose event");
          if (this.disconnected) {
            return;
          }
          this.disconnected = true;
          this.monitor.recordDisconnect();
          return this.subscriptions.notifyAll("disconnected", { willAttemptReconnect: this.monitor.isRunning() });
        },
        error() {
          logger_default.log("WebSocket onerror event");
        }
      };
      connection_default = Connection;
    }
  });

  // node_modules/@rails/actioncable/src/subscription.js
  var extend, Subscription;
  var init_subscription = __esm({
    "node_modules/@rails/actioncable/src/subscription.js"() {
      extend = function(object, properties) {
        if (properties != null) {
          for (let key in properties) {
            const value = properties[key];
            object[key] = value;
          }
        }
        return object;
      };
      Subscription = class {
        constructor(consumer3, params = {}, mixin) {
          this.consumer = consumer3;
          this.identifier = JSON.stringify(params);
          extend(this, mixin);
        }
        // Perform a channel action with the optional data passed as an attribute
        perform(action, data = {}) {
          data.action = action;
          return this.send(data);
        }
        send(data) {
          return this.consumer.send({ command: "message", identifier: this.identifier, data: JSON.stringify(data) });
        }
        unsubscribe() {
          return this.consumer.subscriptions.remove(this);
        }
      };
    }
  });

  // node_modules/@rails/actioncable/src/subscription_guarantor.js
  var SubscriptionGuarantor, subscription_guarantor_default;
  var init_subscription_guarantor = __esm({
    "node_modules/@rails/actioncable/src/subscription_guarantor.js"() {
      init_logger();
      SubscriptionGuarantor = class {
        constructor(subscriptions) {
          this.subscriptions = subscriptions;
          this.pendingSubscriptions = [];
        }
        guarantee(subscription) {
          if (this.pendingSubscriptions.indexOf(subscription) == -1) {
            logger_default.log(`SubscriptionGuarantor guaranteeing ${subscription.identifier}`);
            this.pendingSubscriptions.push(subscription);
          } else {
            logger_default.log(`SubscriptionGuarantor already guaranteeing ${subscription.identifier}`);
          }
          this.startGuaranteeing();
        }
        forget(subscription) {
          logger_default.log(`SubscriptionGuarantor forgetting ${subscription.identifier}`);
          this.pendingSubscriptions = this.pendingSubscriptions.filter((s) => s !== subscription);
        }
        startGuaranteeing() {
          this.stopGuaranteeing();
          this.retrySubscribing();
        }
        stopGuaranteeing() {
          clearTimeout(this.retryTimeout);
        }
        retrySubscribing() {
          this.retryTimeout = setTimeout(
            () => {
              if (this.subscriptions && typeof this.subscriptions.subscribe === "function") {
                this.pendingSubscriptions.map((subscription) => {
                  logger_default.log(`SubscriptionGuarantor resubscribing ${subscription.identifier}`);
                  this.subscriptions.subscribe(subscription);
                });
              }
            },
            500
          );
        }
      };
      subscription_guarantor_default = SubscriptionGuarantor;
    }
  });

  // node_modules/@rails/actioncable/src/subscriptions.js
  var Subscriptions;
  var init_subscriptions = __esm({
    "node_modules/@rails/actioncable/src/subscriptions.js"() {
      init_subscription();
      init_subscription_guarantor();
      init_logger();
      Subscriptions = class {
        constructor(consumer3) {
          this.consumer = consumer3;
          this.guarantor = new subscription_guarantor_default(this);
          this.subscriptions = [];
        }
        create(channelName, mixin) {
          const channel = channelName;
          const params = typeof channel === "object" ? channel : { channel };
          const subscription = new Subscription(this.consumer, params, mixin);
          return this.add(subscription);
        }
        // Private
        add(subscription) {
          this.subscriptions.push(subscription);
          this.consumer.ensureActiveConnection();
          this.notify(subscription, "initialized");
          this.subscribe(subscription);
          return subscription;
        }
        remove(subscription) {
          this.forget(subscription);
          if (!this.findAll(subscription.identifier).length) {
            this.sendCommand(subscription, "unsubscribe");
          }
          return subscription;
        }
        reject(identifier) {
          return this.findAll(identifier).map((subscription) => {
            this.forget(subscription);
            this.notify(subscription, "rejected");
            return subscription;
          });
        }
        forget(subscription) {
          this.guarantor.forget(subscription);
          this.subscriptions = this.subscriptions.filter((s) => s !== subscription);
          return subscription;
        }
        findAll(identifier) {
          return this.subscriptions.filter((s) => s.identifier === identifier);
        }
        reload() {
          return this.subscriptions.map((subscription) => this.subscribe(subscription));
        }
        notifyAll(callbackName, ...args) {
          return this.subscriptions.map((subscription) => this.notify(subscription, callbackName, ...args));
        }
        notify(subscription, callbackName, ...args) {
          let subscriptions;
          if (typeof subscription === "string") {
            subscriptions = this.findAll(subscription);
          } else {
            subscriptions = [subscription];
          }
          return subscriptions.map((subscription2) => typeof subscription2[callbackName] === "function" ? subscription2[callbackName](...args) : void 0);
        }
        subscribe(subscription) {
          if (this.sendCommand(subscription, "subscribe")) {
            this.guarantor.guarantee(subscription);
          }
        }
        confirmSubscription(identifier) {
          logger_default.log(`Subscription confirmed ${identifier}`);
          this.findAll(identifier).map((subscription) => this.guarantor.forget(subscription));
        }
        sendCommand(subscription, command) {
          const { identifier } = subscription;
          return this.consumer.send({ command, identifier });
        }
      };
    }
  });

  // node_modules/@rails/actioncable/src/consumer.js
  function createWebSocketURL(url) {
    if (typeof url === "function") {
      url = url();
    }
    if (url && !/^wss?:/i.test(url)) {
      const a = document.createElement("a");
      a.href = url;
      a.href = a.href;
      a.protocol = a.protocol.replace("http", "ws");
      return a.href;
    } else {
      return url;
    }
  }
  var Consumer;
  var init_consumer = __esm({
    "node_modules/@rails/actioncable/src/consumer.js"() {
      init_connection();
      init_subscriptions();
      Consumer = class {
        constructor(url) {
          this._url = url;
          this.subscriptions = new Subscriptions(this);
          this.connection = new connection_default(this);
          this.subprotocols = [];
        }
        get url() {
          return createWebSocketURL(this._url);
        }
        send(data) {
          return this.connection.send(data);
        }
        connect() {
          return this.connection.open();
        }
        disconnect() {
          return this.connection.close({ allowReconnect: false });
        }
        ensureActiveConnection() {
          if (!this.connection.isActive()) {
            return this.connection.open();
          }
        }
        addSubProtocol(subprotocol) {
          this.subprotocols = [...this.subprotocols, subprotocol];
        }
      };
    }
  });

  // node_modules/@rails/actioncable/src/index.js
  var src_exports = {};
  __export(src_exports, {
    Connection: () => connection_default,
    ConnectionMonitor: () => connection_monitor_default,
    Consumer: () => Consumer,
    INTERNAL: () => internal_default,
    Subscription: () => Subscription,
    SubscriptionGuarantor: () => subscription_guarantor_default,
    Subscriptions: () => Subscriptions,
    adapters: () => adapters_default,
    createConsumer: () => createConsumer,
    createWebSocketURL: () => createWebSocketURL,
    getConfig: () => getConfig,
    logger: () => logger_default
  });
  function createConsumer(url = getConfig("url") || internal_default.default_mount_path) {
    return new Consumer(url);
  }
  function getConfig(name) {
    const element = document.head.querySelector(`meta[name='action-cable-${name}']`);
    if (element) {
      return element.getAttribute("content");
    }
  }
  var init_src = __esm({
    "node_modules/@rails/actioncable/src/index.js"() {
      init_connection();
      init_connection_monitor();
      init_consumer();
      init_internal();
      init_subscription();
      init_subscriptions();
      init_subscription_guarantor();
      init_adapters();
      init_logger();
    }
  });

  // node_modules/actioncable/lib/assets/compiled/action_cable.js
  var require_action_cable = __commonJS({
    "node_modules/actioncable/lib/assets/compiled/action_cable.js"(exports, module) {
      (function() {
        var context = this;
        (function() {
          (function() {
            var slice = [].slice;
            this.ActionCable = {
              INTERNAL: {
                "message_types": {
                  "welcome": "welcome",
                  "ping": "ping",
                  "confirmation": "confirm_subscription",
                  "rejection": "reject_subscription"
                },
                "default_mount_path": "/cable",
                "protocols": ["actioncable-v1-json", "actioncable-unsupported"]
              },
              WebSocket: window.WebSocket,
              logger: window.console,
              createConsumer: function(url) {
                var ref;
                if (url == null) {
                  url = (ref = this.getConfig("url")) != null ? ref : this.INTERNAL.default_mount_path;
                }
                return new ActionCable.Consumer(this.createWebSocketURL(url));
              },
              getConfig: function(name) {
                var element;
                element = document.head.querySelector("meta[name='action-cable-" + name + "']");
                return element != null ? element.getAttribute("content") : void 0;
              },
              createWebSocketURL: function(url) {
                var a;
                if (url && !/^wss?:/i.test(url)) {
                  a = document.createElement("a");
                  a.href = url;
                  a.href = a.href;
                  a.protocol = a.protocol.replace("http", "ws");
                  return a.href;
                } else {
                  return url;
                }
              },
              startDebugging: function() {
                return this.debugging = true;
              },
              stopDebugging: function() {
                return this.debugging = null;
              },
              log: function() {
                var messages, ref;
                messages = 1 <= arguments.length ? slice.call(arguments, 0) : [];
                if (this.debugging) {
                  messages.push(Date.now());
                  return (ref = this.logger).log.apply(ref, ["[ActionCable]"].concat(slice.call(messages)));
                }
              }
            };
          }).call(this);
        }).call(context);
        var ActionCable = context.ActionCable;
        (function() {
          (function() {
            var bind = function(fn, me) {
              return function() {
                return fn.apply(me, arguments);
              };
            };
            ActionCable.ConnectionMonitor = (function() {
              var clamp, now2, secondsSince2;
              ConnectionMonitor2.pollInterval = {
                min: 3,
                max: 30
              };
              ConnectionMonitor2.staleThreshold = 6;
              function ConnectionMonitor2(connection) {
                this.connection = connection;
                this.visibilityDidChange = bind(this.visibilityDidChange, this);
                this.reconnectAttempts = 0;
              }
              ConnectionMonitor2.prototype.start = function() {
                if (!this.isRunning()) {
                  this.startedAt = now2();
                  delete this.stoppedAt;
                  this.startPolling();
                  document.addEventListener("visibilitychange", this.visibilityDidChange);
                  return ActionCable.log("ConnectionMonitor started. pollInterval = " + this.getPollInterval() + " ms");
                }
              };
              ConnectionMonitor2.prototype.stop = function() {
                if (this.isRunning()) {
                  this.stoppedAt = now2();
                  this.stopPolling();
                  document.removeEventListener("visibilitychange", this.visibilityDidChange);
                  return ActionCable.log("ConnectionMonitor stopped");
                }
              };
              ConnectionMonitor2.prototype.isRunning = function() {
                return this.startedAt != null && this.stoppedAt == null;
              };
              ConnectionMonitor2.prototype.recordPing = function() {
                return this.pingedAt = now2();
              };
              ConnectionMonitor2.prototype.recordConnect = function() {
                this.reconnectAttempts = 0;
                this.recordPing();
                delete this.disconnectedAt;
                return ActionCable.log("ConnectionMonitor recorded connect");
              };
              ConnectionMonitor2.prototype.recordDisconnect = function() {
                this.disconnectedAt = now2();
                return ActionCable.log("ConnectionMonitor recorded disconnect");
              };
              ConnectionMonitor2.prototype.startPolling = function() {
                this.stopPolling();
                return this.poll();
              };
              ConnectionMonitor2.prototype.stopPolling = function() {
                return clearTimeout(this.pollTimeout);
              };
              ConnectionMonitor2.prototype.poll = function() {
                return this.pollTimeout = setTimeout(/* @__PURE__ */ (function(_this) {
                  return function() {
                    _this.reconnectIfStale();
                    return _this.poll();
                  };
                })(this), this.getPollInterval());
              };
              ConnectionMonitor2.prototype.getPollInterval = function() {
                var interval, max, min, ref;
                ref = this.constructor.pollInterval, min = ref.min, max = ref.max;
                interval = 5 * Math.log(this.reconnectAttempts + 1);
                return Math.round(clamp(interval, min, max) * 1e3);
              };
              ConnectionMonitor2.prototype.reconnectIfStale = function() {
                if (this.connectionIsStale()) {
                  ActionCable.log("ConnectionMonitor detected stale connection. reconnectAttempts = " + this.reconnectAttempts + ", pollInterval = " + this.getPollInterval() + " ms, time disconnected = " + secondsSince2(this.disconnectedAt) + " s, stale threshold = " + this.constructor.staleThreshold + " s");
                  this.reconnectAttempts++;
                  if (this.disconnectedRecently()) {
                    return ActionCable.log("ConnectionMonitor skipping reopening recent disconnect");
                  } else {
                    ActionCable.log("ConnectionMonitor reopening");
                    return this.connection.reopen();
                  }
                }
              };
              ConnectionMonitor2.prototype.connectionIsStale = function() {
                var ref;
                return secondsSince2((ref = this.pingedAt) != null ? ref : this.startedAt) > this.constructor.staleThreshold;
              };
              ConnectionMonitor2.prototype.disconnectedRecently = function() {
                return this.disconnectedAt && secondsSince2(this.disconnectedAt) < this.constructor.staleThreshold;
              };
              ConnectionMonitor2.prototype.visibilityDidChange = function() {
                if (document.visibilityState === "visible") {
                  return setTimeout(/* @__PURE__ */ (function(_this) {
                    return function() {
                      if (_this.connectionIsStale() || !_this.connection.isOpen()) {
                        ActionCable.log("ConnectionMonitor reopening stale connection on visibilitychange. visbilityState = " + document.visibilityState);
                        return _this.connection.reopen();
                      }
                    };
                  })(this), 200);
                }
              };
              now2 = function() {
                return (/* @__PURE__ */ new Date()).getTime();
              };
              secondsSince2 = function(time) {
                return (now2() - time) / 1e3;
              };
              clamp = function(number, min, max) {
                return Math.max(min, Math.min(max, number));
              };
              return ConnectionMonitor2;
            })();
          }).call(this);
          (function() {
            var i, message_types2, protocols2, ref, supportedProtocols2, unsupportedProtocol, slice = [].slice, bind = function(fn, me) {
              return function() {
                return fn.apply(me, arguments);
              };
            }, indexOf2 = [].indexOf || function(item) {
              for (var i2 = 0, l = this.length; i2 < l; i2++) {
                if (i2 in this && this[i2] === item) return i2;
              }
              return -1;
            };
            ref = ActionCable.INTERNAL, message_types2 = ref.message_types, protocols2 = ref.protocols;
            supportedProtocols2 = 2 <= protocols2.length ? slice.call(protocols2, 0, i = protocols2.length - 1) : (i = 0, []), unsupportedProtocol = protocols2[i++];
            ActionCable.Connection = (function() {
              Connection2.reopenDelay = 500;
              function Connection2(consumer3) {
                this.consumer = consumer3;
                this.open = bind(this.open, this);
                this.subscriptions = this.consumer.subscriptions;
                this.monitor = new ActionCable.ConnectionMonitor(this);
                this.disconnected = true;
              }
              Connection2.prototype.send = function(data) {
                if (this.isOpen()) {
                  this.webSocket.send(JSON.stringify(data));
                  return true;
                } else {
                  return false;
                }
              };
              Connection2.prototype.open = function() {
                if (this.isActive()) {
                  ActionCable.log("Attempted to open WebSocket, but existing socket is " + this.getState());
                  return false;
                } else {
                  ActionCable.log("Opening WebSocket, current state is " + this.getState() + ", subprotocols: " + protocols2);
                  if (this.webSocket != null) {
                    this.uninstallEventHandlers();
                  }
                  this.webSocket = new ActionCable.WebSocket(this.consumer.url, protocols2);
                  this.installEventHandlers();
                  this.monitor.start();
                  return true;
                }
              };
              Connection2.prototype.close = function(arg) {
                var allowReconnect, ref1;
                allowReconnect = (arg != null ? arg : {
                  allowReconnect: true
                }).allowReconnect;
                if (!allowReconnect) {
                  this.monitor.stop();
                }
                if (this.isActive()) {
                  return (ref1 = this.webSocket) != null ? ref1.close() : void 0;
                }
              };
              Connection2.prototype.reopen = function() {
                var error2;
                ActionCable.log("Reopening WebSocket, current state is " + this.getState());
                if (this.isActive()) {
                  try {
                    return this.close();
                  } catch (error1) {
                    error2 = error1;
                    return ActionCable.log("Failed to reopen WebSocket", error2);
                  } finally {
                    ActionCable.log("Reopening WebSocket in " + this.constructor.reopenDelay + "ms");
                    setTimeout(this.open, this.constructor.reopenDelay);
                  }
                } else {
                  return this.open();
                }
              };
              Connection2.prototype.getProtocol = function() {
                var ref1;
                return (ref1 = this.webSocket) != null ? ref1.protocol : void 0;
              };
              Connection2.prototype.isOpen = function() {
                return this.isState("open");
              };
              Connection2.prototype.isActive = function() {
                return this.isState("open", "connecting");
              };
              Connection2.prototype.isProtocolSupported = function() {
                var ref1;
                return ref1 = this.getProtocol(), indexOf2.call(supportedProtocols2, ref1) >= 0;
              };
              Connection2.prototype.isState = function() {
                var ref1, states;
                states = 1 <= arguments.length ? slice.call(arguments, 0) : [];
                return ref1 = this.getState(), indexOf2.call(states, ref1) >= 0;
              };
              Connection2.prototype.getState = function() {
                var ref1, state, value;
                for (state in WebSocket) {
                  value = WebSocket[state];
                  if (value === ((ref1 = this.webSocket) != null ? ref1.readyState : void 0)) {
                    return state.toLowerCase();
                  }
                }
                return null;
              };
              Connection2.prototype.installEventHandlers = function() {
                var eventName, handler;
                for (eventName in this.events) {
                  handler = this.events[eventName].bind(this);
                  this.webSocket["on" + eventName] = handler;
                }
              };
              Connection2.prototype.uninstallEventHandlers = function() {
                var eventName;
                for (eventName in this.events) {
                  this.webSocket["on" + eventName] = function() {
                  };
                }
              };
              Connection2.prototype.events = {
                message: function(event) {
                  var identifier, message, ref1, type;
                  if (!this.isProtocolSupported()) {
                    return;
                  }
                  ref1 = JSON.parse(event.data), identifier = ref1.identifier, message = ref1.message, type = ref1.type;
                  switch (type) {
                    case message_types2.welcome:
                      this.monitor.recordConnect();
                      return this.subscriptions.reload();
                    case message_types2.ping:
                      return this.monitor.recordPing();
                    case message_types2.confirmation:
                      return this.subscriptions.notify(identifier, "connected");
                    case message_types2.rejection:
                      return this.subscriptions.reject(identifier);
                    default:
                      return this.subscriptions.notify(identifier, "received", message);
                  }
                },
                open: function() {
                  ActionCable.log("WebSocket onopen event, using '" + this.getProtocol() + "' subprotocol");
                  this.disconnected = false;
                  if (!this.isProtocolSupported()) {
                    ActionCable.log("Protocol is unsupported. Stopping monitor and disconnecting.");
                    return this.close({
                      allowReconnect: false
                    });
                  }
                },
                close: function(event) {
                  ActionCable.log("WebSocket onclose event");
                  if (this.disconnected) {
                    return;
                  }
                  this.disconnected = true;
                  this.monitor.recordDisconnect();
                  return this.subscriptions.notifyAll("disconnected", {
                    willAttemptReconnect: this.monitor.isRunning()
                  });
                },
                error: function() {
                  return ActionCable.log("WebSocket onerror event");
                }
              };
              return Connection2;
            })();
          }).call(this);
          (function() {
            var slice = [].slice;
            ActionCable.Subscriptions = (function() {
              function Subscriptions2(consumer3) {
                this.consumer = consumer3;
                this.subscriptions = [];
              }
              Subscriptions2.prototype.create = function(channelName, mixin) {
                var channel, params, subscription;
                channel = channelName;
                params = typeof channel === "object" ? channel : {
                  channel
                };
                subscription = new ActionCable.Subscription(this.consumer, params, mixin);
                return this.add(subscription);
              };
              Subscriptions2.prototype.add = function(subscription) {
                this.subscriptions.push(subscription);
                this.consumer.ensureActiveConnection();
                this.notify(subscription, "initialized");
                this.sendCommand(subscription, "subscribe");
                return subscription;
              };
              Subscriptions2.prototype.remove = function(subscription) {
                this.forget(subscription);
                if (!this.findAll(subscription.identifier).length) {
                  this.sendCommand(subscription, "unsubscribe");
                }
                return subscription;
              };
              Subscriptions2.prototype.reject = function(identifier) {
                var i, len, ref, results, subscription;
                ref = this.findAll(identifier);
                results = [];
                for (i = 0, len = ref.length; i < len; i++) {
                  subscription = ref[i];
                  this.forget(subscription);
                  this.notify(subscription, "rejected");
                  results.push(subscription);
                }
                return results;
              };
              Subscriptions2.prototype.forget = function(subscription) {
                var s;
                this.subscriptions = (function() {
                  var i, len, ref, results;
                  ref = this.subscriptions;
                  results = [];
                  for (i = 0, len = ref.length; i < len; i++) {
                    s = ref[i];
                    if (s !== subscription) {
                      results.push(s);
                    }
                  }
                  return results;
                }).call(this);
                return subscription;
              };
              Subscriptions2.prototype.findAll = function(identifier) {
                var i, len, ref, results, s;
                ref = this.subscriptions;
                results = [];
                for (i = 0, len = ref.length; i < len; i++) {
                  s = ref[i];
                  if (s.identifier === identifier) {
                    results.push(s);
                  }
                }
                return results;
              };
              Subscriptions2.prototype.reload = function() {
                var i, len, ref, results, subscription;
                ref = this.subscriptions;
                results = [];
                for (i = 0, len = ref.length; i < len; i++) {
                  subscription = ref[i];
                  results.push(this.sendCommand(subscription, "subscribe"));
                }
                return results;
              };
              Subscriptions2.prototype.notifyAll = function() {
                var args, callbackName, i, len, ref, results, subscription;
                callbackName = arguments[0], args = 2 <= arguments.length ? slice.call(arguments, 1) : [];
                ref = this.subscriptions;
                results = [];
                for (i = 0, len = ref.length; i < len; i++) {
                  subscription = ref[i];
                  results.push(this.notify.apply(this, [subscription, callbackName].concat(slice.call(args))));
                }
                return results;
              };
              Subscriptions2.prototype.notify = function() {
                var args, callbackName, i, len, results, subscription, subscriptions;
                subscription = arguments[0], callbackName = arguments[1], args = 3 <= arguments.length ? slice.call(arguments, 2) : [];
                if (typeof subscription === "string") {
                  subscriptions = this.findAll(subscription);
                } else {
                  subscriptions = [subscription];
                }
                results = [];
                for (i = 0, len = subscriptions.length; i < len; i++) {
                  subscription = subscriptions[i];
                  results.push(typeof subscription[callbackName] === "function" ? subscription[callbackName].apply(subscription, args) : void 0);
                }
                return results;
              };
              Subscriptions2.prototype.sendCommand = function(subscription, command) {
                var identifier;
                identifier = subscription.identifier;
                return this.consumer.send({
                  command,
                  identifier
                });
              };
              return Subscriptions2;
            })();
          }).call(this);
          (function() {
            ActionCable.Subscription = (function() {
              var extend3;
              function Subscription2(consumer3, params, mixin) {
                this.consumer = consumer3;
                if (params == null) {
                  params = {};
                }
                this.identifier = JSON.stringify(params);
                extend3(this, mixin);
              }
              Subscription2.prototype.perform = function(action, data) {
                if (data == null) {
                  data = {};
                }
                data.action = action;
                return this.send(data);
              };
              Subscription2.prototype.send = function(data) {
                return this.consumer.send({
                  command: "message",
                  identifier: this.identifier,
                  data: JSON.stringify(data)
                });
              };
              Subscription2.prototype.unsubscribe = function() {
                return this.consumer.subscriptions.remove(this);
              };
              extend3 = function(object, properties) {
                var key, value;
                if (properties != null) {
                  for (key in properties) {
                    value = properties[key];
                    object[key] = value;
                  }
                }
                return object;
              };
              return Subscription2;
            })();
          }).call(this);
          (function() {
            ActionCable.Consumer = (function() {
              function Consumer2(url) {
                this.url = url;
                this.subscriptions = new ActionCable.Subscriptions(this);
                this.connection = new ActionCable.Connection(this);
              }
              Consumer2.prototype.send = function(data) {
                return this.connection.send(data);
              };
              Consumer2.prototype.connect = function() {
                return this.connection.open();
              };
              Consumer2.prototype.disconnect = function() {
                return this.connection.close({
                  allowReconnect: false
                });
              };
              Consumer2.prototype.ensureActiveConnection = function() {
                if (!this.connection.isActive()) {
                  return this.connection.open();
                }
              };
              return Consumer2;
            })();
          }).call(this);
        }).call(this);
        if (typeof module === "object" && module.exports) {
          module.exports = ActionCable;
        } else if (typeof define === "function" && define.amd) {
          define(ActionCable);
        }
      }).call(exports);
    }
  });

  // node_modules/lodash/isArray.js
  var require_isArray = __commonJS({
    "node_modules/lodash/isArray.js"(exports, module) {
      var isArray2 = Array.isArray;
      module.exports = isArray2;
    }
  });

  // node_modules/lodash/_freeGlobal.js
  var require_freeGlobal = __commonJS({
    "node_modules/lodash/_freeGlobal.js"(exports, module) {
      var freeGlobal = typeof global == "object" && global && global.Object === Object && global;
      module.exports = freeGlobal;
    }
  });

  // node_modules/lodash/_root.js
  var require_root = __commonJS({
    "node_modules/lodash/_root.js"(exports, module) {
      var freeGlobal = require_freeGlobal();
      var freeSelf = typeof self == "object" && self && self.Object === Object && self;
      var root = freeGlobal || freeSelf || Function("return this")();
      module.exports = root;
    }
  });

  // node_modules/lodash/_Symbol.js
  var require_Symbol = __commonJS({
    "node_modules/lodash/_Symbol.js"(exports, module) {
      var root = require_root();
      var Symbol2 = root.Symbol;
      module.exports = Symbol2;
    }
  });

  // node_modules/lodash/_getRawTag.js
  var require_getRawTag = __commonJS({
    "node_modules/lodash/_getRawTag.js"(exports, module) {
      var Symbol2 = require_Symbol();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      var nativeObjectToString = objectProto.toString;
      var symToStringTag = Symbol2 ? Symbol2.toStringTag : void 0;
      function getRawTag(value) {
        var isOwn = hasOwnProperty.call(value, symToStringTag), tag = value[symToStringTag];
        try {
          value[symToStringTag] = void 0;
          var unmasked = true;
        } catch (e) {
        }
        var result = nativeObjectToString.call(value);
        if (unmasked) {
          if (isOwn) {
            value[symToStringTag] = tag;
          } else {
            delete value[symToStringTag];
          }
        }
        return result;
      }
      module.exports = getRawTag;
    }
  });

  // node_modules/lodash/_objectToString.js
  var require_objectToString = __commonJS({
    "node_modules/lodash/_objectToString.js"(exports, module) {
      var objectProto = Object.prototype;
      var nativeObjectToString = objectProto.toString;
      function objectToString(value) {
        return nativeObjectToString.call(value);
      }
      module.exports = objectToString;
    }
  });

  // node_modules/lodash/_baseGetTag.js
  var require_baseGetTag = __commonJS({
    "node_modules/lodash/_baseGetTag.js"(exports, module) {
      var Symbol2 = require_Symbol();
      var getRawTag = require_getRawTag();
      var objectToString = require_objectToString();
      var nullTag = "[object Null]";
      var undefinedTag = "[object Undefined]";
      var symToStringTag = Symbol2 ? Symbol2.toStringTag : void 0;
      function baseGetTag(value) {
        if (value == null) {
          return value === void 0 ? undefinedTag : nullTag;
        }
        return symToStringTag && symToStringTag in Object(value) ? getRawTag(value) : objectToString(value);
      }
      module.exports = baseGetTag;
    }
  });

  // node_modules/lodash/isObjectLike.js
  var require_isObjectLike = __commonJS({
    "node_modules/lodash/isObjectLike.js"(exports, module) {
      function isObjectLike(value) {
        return value != null && typeof value == "object";
      }
      module.exports = isObjectLike;
    }
  });

  // node_modules/lodash/isSymbol.js
  var require_isSymbol = __commonJS({
    "node_modules/lodash/isSymbol.js"(exports, module) {
      var baseGetTag = require_baseGetTag();
      var isObjectLike = require_isObjectLike();
      var symbolTag = "[object Symbol]";
      function isSymbol(value) {
        return typeof value == "symbol" || isObjectLike(value) && baseGetTag(value) == symbolTag;
      }
      module.exports = isSymbol;
    }
  });

  // node_modules/lodash/_isKey.js
  var require_isKey = __commonJS({
    "node_modules/lodash/_isKey.js"(exports, module) {
      var isArray2 = require_isArray();
      var isSymbol = require_isSymbol();
      var reIsDeepProp = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/;
      var reIsPlainProp = /^\w*$/;
      function isKey(value, object) {
        if (isArray2(value)) {
          return false;
        }
        var type = typeof value;
        if (type == "number" || type == "symbol" || type == "boolean" || value == null || isSymbol(value)) {
          return true;
        }
        return reIsPlainProp.test(value) || !reIsDeepProp.test(value) || object != null && value in Object(object);
      }
      module.exports = isKey;
    }
  });

  // node_modules/lodash/isObject.js
  var require_isObject = __commonJS({
    "node_modules/lodash/isObject.js"(exports, module) {
      function isObject(value) {
        var type = typeof value;
        return value != null && (type == "object" || type == "function");
      }
      module.exports = isObject;
    }
  });

  // node_modules/lodash/isFunction.js
  var require_isFunction = __commonJS({
    "node_modules/lodash/isFunction.js"(exports, module) {
      var baseGetTag = require_baseGetTag();
      var isObject = require_isObject();
      var asyncTag = "[object AsyncFunction]";
      var funcTag = "[object Function]";
      var genTag = "[object GeneratorFunction]";
      var proxyTag = "[object Proxy]";
      function isFunction(value) {
        if (!isObject(value)) {
          return false;
        }
        var tag = baseGetTag(value);
        return tag == funcTag || tag == genTag || tag == asyncTag || tag == proxyTag;
      }
      module.exports = isFunction;
    }
  });

  // node_modules/lodash/_coreJsData.js
  var require_coreJsData = __commonJS({
    "node_modules/lodash/_coreJsData.js"(exports, module) {
      var root = require_root();
      var coreJsData = root["__core-js_shared__"];
      module.exports = coreJsData;
    }
  });

  // node_modules/lodash/_isMasked.js
  var require_isMasked = __commonJS({
    "node_modules/lodash/_isMasked.js"(exports, module) {
      var coreJsData = require_coreJsData();
      var maskSrcKey = (function() {
        var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || "");
        return uid ? "Symbol(src)_1." + uid : "";
      })();
      function isMasked(func) {
        return !!maskSrcKey && maskSrcKey in func;
      }
      module.exports = isMasked;
    }
  });

  // node_modules/lodash/_toSource.js
  var require_toSource = __commonJS({
    "node_modules/lodash/_toSource.js"(exports, module) {
      var funcProto = Function.prototype;
      var funcToString = funcProto.toString;
      function toSource(func) {
        if (func != null) {
          try {
            return funcToString.call(func);
          } catch (e) {
          }
          try {
            return func + "";
          } catch (e) {
          }
        }
        return "";
      }
      module.exports = toSource;
    }
  });

  // node_modules/lodash/_baseIsNative.js
  var require_baseIsNative = __commonJS({
    "node_modules/lodash/_baseIsNative.js"(exports, module) {
      var isFunction = require_isFunction();
      var isMasked = require_isMasked();
      var isObject = require_isObject();
      var toSource = require_toSource();
      var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;
      var reIsHostCtor = /^\[object .+?Constructor\]$/;
      var funcProto = Function.prototype;
      var objectProto = Object.prototype;
      var funcToString = funcProto.toString;
      var hasOwnProperty = objectProto.hasOwnProperty;
      var reIsNative = RegExp(
        "^" + funcToString.call(hasOwnProperty).replace(reRegExpChar, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
      );
      function baseIsNative(value) {
        if (!isObject(value) || isMasked(value)) {
          return false;
        }
        var pattern = isFunction(value) ? reIsNative : reIsHostCtor;
        return pattern.test(toSource(value));
      }
      module.exports = baseIsNative;
    }
  });

  // node_modules/lodash/_getValue.js
  var require_getValue = __commonJS({
    "node_modules/lodash/_getValue.js"(exports, module) {
      function getValue(object, key) {
        return object == null ? void 0 : object[key];
      }
      module.exports = getValue;
    }
  });

  // node_modules/lodash/_getNative.js
  var require_getNative = __commonJS({
    "node_modules/lodash/_getNative.js"(exports, module) {
      var baseIsNative = require_baseIsNative();
      var getValue = require_getValue();
      function getNative(object, key) {
        var value = getValue(object, key);
        return baseIsNative(value) ? value : void 0;
      }
      module.exports = getNative;
    }
  });

  // node_modules/lodash/_nativeCreate.js
  var require_nativeCreate = __commonJS({
    "node_modules/lodash/_nativeCreate.js"(exports, module) {
      var getNative = require_getNative();
      var nativeCreate = getNative(Object, "create");
      module.exports = nativeCreate;
    }
  });

  // node_modules/lodash/_hashClear.js
  var require_hashClear = __commonJS({
    "node_modules/lodash/_hashClear.js"(exports, module) {
      var nativeCreate = require_nativeCreate();
      function hashClear() {
        this.__data__ = nativeCreate ? nativeCreate(null) : {};
        this.size = 0;
      }
      module.exports = hashClear;
    }
  });

  // node_modules/lodash/_hashDelete.js
  var require_hashDelete = __commonJS({
    "node_modules/lodash/_hashDelete.js"(exports, module) {
      function hashDelete(key) {
        var result = this.has(key) && delete this.__data__[key];
        this.size -= result ? 1 : 0;
        return result;
      }
      module.exports = hashDelete;
    }
  });

  // node_modules/lodash/_hashGet.js
  var require_hashGet = __commonJS({
    "node_modules/lodash/_hashGet.js"(exports, module) {
      var nativeCreate = require_nativeCreate();
      var HASH_UNDEFINED = "__lodash_hash_undefined__";
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function hashGet(key) {
        var data = this.__data__;
        if (nativeCreate) {
          var result = data[key];
          return result === HASH_UNDEFINED ? void 0 : result;
        }
        return hasOwnProperty.call(data, key) ? data[key] : void 0;
      }
      module.exports = hashGet;
    }
  });

  // node_modules/lodash/_hashHas.js
  var require_hashHas = __commonJS({
    "node_modules/lodash/_hashHas.js"(exports, module) {
      var nativeCreate = require_nativeCreate();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function hashHas(key) {
        var data = this.__data__;
        return nativeCreate ? data[key] !== void 0 : hasOwnProperty.call(data, key);
      }
      module.exports = hashHas;
    }
  });

  // node_modules/lodash/_hashSet.js
  var require_hashSet = __commonJS({
    "node_modules/lodash/_hashSet.js"(exports, module) {
      var nativeCreate = require_nativeCreate();
      var HASH_UNDEFINED = "__lodash_hash_undefined__";
      function hashSet(key, value) {
        var data = this.__data__;
        this.size += this.has(key) ? 0 : 1;
        data[key] = nativeCreate && value === void 0 ? HASH_UNDEFINED : value;
        return this;
      }
      module.exports = hashSet;
    }
  });

  // node_modules/lodash/_Hash.js
  var require_Hash = __commonJS({
    "node_modules/lodash/_Hash.js"(exports, module) {
      var hashClear = require_hashClear();
      var hashDelete = require_hashDelete();
      var hashGet = require_hashGet();
      var hashHas = require_hashHas();
      var hashSet = require_hashSet();
      function Hash(entries) {
        var index = -1, length = entries == null ? 0 : entries.length;
        this.clear();
        while (++index < length) {
          var entry = entries[index];
          this.set(entry[0], entry[1]);
        }
      }
      Hash.prototype.clear = hashClear;
      Hash.prototype["delete"] = hashDelete;
      Hash.prototype.get = hashGet;
      Hash.prototype.has = hashHas;
      Hash.prototype.set = hashSet;
      module.exports = Hash;
    }
  });

  // node_modules/lodash/_listCacheClear.js
  var require_listCacheClear = __commonJS({
    "node_modules/lodash/_listCacheClear.js"(exports, module) {
      function listCacheClear() {
        this.__data__ = [];
        this.size = 0;
      }
      module.exports = listCacheClear;
    }
  });

  // node_modules/lodash/eq.js
  var require_eq = __commonJS({
    "node_modules/lodash/eq.js"(exports, module) {
      function eq(value, other) {
        return value === other || value !== value && other !== other;
      }
      module.exports = eq;
    }
  });

  // node_modules/lodash/_assocIndexOf.js
  var require_assocIndexOf = __commonJS({
    "node_modules/lodash/_assocIndexOf.js"(exports, module) {
      var eq = require_eq();
      function assocIndexOf(array, key) {
        var length = array.length;
        while (length--) {
          if (eq(array[length][0], key)) {
            return length;
          }
        }
        return -1;
      }
      module.exports = assocIndexOf;
    }
  });

  // node_modules/lodash/_listCacheDelete.js
  var require_listCacheDelete = __commonJS({
    "node_modules/lodash/_listCacheDelete.js"(exports, module) {
      var assocIndexOf = require_assocIndexOf();
      var arrayProto = Array.prototype;
      var splice = arrayProto.splice;
      function listCacheDelete(key) {
        var data = this.__data__, index = assocIndexOf(data, key);
        if (index < 0) {
          return false;
        }
        var lastIndex = data.length - 1;
        if (index == lastIndex) {
          data.pop();
        } else {
          splice.call(data, index, 1);
        }
        --this.size;
        return true;
      }
      module.exports = listCacheDelete;
    }
  });

  // node_modules/lodash/_listCacheGet.js
  var require_listCacheGet = __commonJS({
    "node_modules/lodash/_listCacheGet.js"(exports, module) {
      var assocIndexOf = require_assocIndexOf();
      function listCacheGet(key) {
        var data = this.__data__, index = assocIndexOf(data, key);
        return index < 0 ? void 0 : data[index][1];
      }
      module.exports = listCacheGet;
    }
  });

  // node_modules/lodash/_listCacheHas.js
  var require_listCacheHas = __commonJS({
    "node_modules/lodash/_listCacheHas.js"(exports, module) {
      var assocIndexOf = require_assocIndexOf();
      function listCacheHas(key) {
        return assocIndexOf(this.__data__, key) > -1;
      }
      module.exports = listCacheHas;
    }
  });

  // node_modules/lodash/_listCacheSet.js
  var require_listCacheSet = __commonJS({
    "node_modules/lodash/_listCacheSet.js"(exports, module) {
      var assocIndexOf = require_assocIndexOf();
      function listCacheSet(key, value) {
        var data = this.__data__, index = assocIndexOf(data, key);
        if (index < 0) {
          ++this.size;
          data.push([key, value]);
        } else {
          data[index][1] = value;
        }
        return this;
      }
      module.exports = listCacheSet;
    }
  });

  // node_modules/lodash/_ListCache.js
  var require_ListCache = __commonJS({
    "node_modules/lodash/_ListCache.js"(exports, module) {
      var listCacheClear = require_listCacheClear();
      var listCacheDelete = require_listCacheDelete();
      var listCacheGet = require_listCacheGet();
      var listCacheHas = require_listCacheHas();
      var listCacheSet = require_listCacheSet();
      function ListCache(entries) {
        var index = -1, length = entries == null ? 0 : entries.length;
        this.clear();
        while (++index < length) {
          var entry = entries[index];
          this.set(entry[0], entry[1]);
        }
      }
      ListCache.prototype.clear = listCacheClear;
      ListCache.prototype["delete"] = listCacheDelete;
      ListCache.prototype.get = listCacheGet;
      ListCache.prototype.has = listCacheHas;
      ListCache.prototype.set = listCacheSet;
      module.exports = ListCache;
    }
  });

  // node_modules/lodash/_Map.js
  var require_Map = __commonJS({
    "node_modules/lodash/_Map.js"(exports, module) {
      var getNative = require_getNative();
      var root = require_root();
      var Map2 = getNative(root, "Map");
      module.exports = Map2;
    }
  });

  // node_modules/lodash/_mapCacheClear.js
  var require_mapCacheClear = __commonJS({
    "node_modules/lodash/_mapCacheClear.js"(exports, module) {
      var Hash = require_Hash();
      var ListCache = require_ListCache();
      var Map2 = require_Map();
      function mapCacheClear() {
        this.size = 0;
        this.__data__ = {
          "hash": new Hash(),
          "map": new (Map2 || ListCache)(),
          "string": new Hash()
        };
      }
      module.exports = mapCacheClear;
    }
  });

  // node_modules/lodash/_isKeyable.js
  var require_isKeyable = __commonJS({
    "node_modules/lodash/_isKeyable.js"(exports, module) {
      function isKeyable(value) {
        var type = typeof value;
        return type == "string" || type == "number" || type == "symbol" || type == "boolean" ? value !== "__proto__" : value === null;
      }
      module.exports = isKeyable;
    }
  });

  // node_modules/lodash/_getMapData.js
  var require_getMapData = __commonJS({
    "node_modules/lodash/_getMapData.js"(exports, module) {
      var isKeyable = require_isKeyable();
      function getMapData(map, key) {
        var data = map.__data__;
        return isKeyable(key) ? data[typeof key == "string" ? "string" : "hash"] : data.map;
      }
      module.exports = getMapData;
    }
  });

  // node_modules/lodash/_mapCacheDelete.js
  var require_mapCacheDelete = __commonJS({
    "node_modules/lodash/_mapCacheDelete.js"(exports, module) {
      var getMapData = require_getMapData();
      function mapCacheDelete(key) {
        var result = getMapData(this, key)["delete"](key);
        this.size -= result ? 1 : 0;
        return result;
      }
      module.exports = mapCacheDelete;
    }
  });

  // node_modules/lodash/_mapCacheGet.js
  var require_mapCacheGet = __commonJS({
    "node_modules/lodash/_mapCacheGet.js"(exports, module) {
      var getMapData = require_getMapData();
      function mapCacheGet(key) {
        return getMapData(this, key).get(key);
      }
      module.exports = mapCacheGet;
    }
  });

  // node_modules/lodash/_mapCacheHas.js
  var require_mapCacheHas = __commonJS({
    "node_modules/lodash/_mapCacheHas.js"(exports, module) {
      var getMapData = require_getMapData();
      function mapCacheHas(key) {
        return getMapData(this, key).has(key);
      }
      module.exports = mapCacheHas;
    }
  });

  // node_modules/lodash/_mapCacheSet.js
  var require_mapCacheSet = __commonJS({
    "node_modules/lodash/_mapCacheSet.js"(exports, module) {
      var getMapData = require_getMapData();
      function mapCacheSet(key, value) {
        var data = getMapData(this, key), size = data.size;
        data.set(key, value);
        this.size += data.size == size ? 0 : 1;
        return this;
      }
      module.exports = mapCacheSet;
    }
  });

  // node_modules/lodash/_MapCache.js
  var require_MapCache = __commonJS({
    "node_modules/lodash/_MapCache.js"(exports, module) {
      var mapCacheClear = require_mapCacheClear();
      var mapCacheDelete = require_mapCacheDelete();
      var mapCacheGet = require_mapCacheGet();
      var mapCacheHas = require_mapCacheHas();
      var mapCacheSet = require_mapCacheSet();
      function MapCache(entries) {
        var index = -1, length = entries == null ? 0 : entries.length;
        this.clear();
        while (++index < length) {
          var entry = entries[index];
          this.set(entry[0], entry[1]);
        }
      }
      MapCache.prototype.clear = mapCacheClear;
      MapCache.prototype["delete"] = mapCacheDelete;
      MapCache.prototype.get = mapCacheGet;
      MapCache.prototype.has = mapCacheHas;
      MapCache.prototype.set = mapCacheSet;
      module.exports = MapCache;
    }
  });

  // node_modules/lodash/memoize.js
  var require_memoize = __commonJS({
    "node_modules/lodash/memoize.js"(exports, module) {
      var MapCache = require_MapCache();
      var FUNC_ERROR_TEXT = "Expected a function";
      function memoize(func, resolver) {
        if (typeof func != "function" || resolver != null && typeof resolver != "function") {
          throw new TypeError(FUNC_ERROR_TEXT);
        }
        var memoized = function() {
          var args = arguments, key = resolver ? resolver.apply(this, args) : args[0], cache2 = memoized.cache;
          if (cache2.has(key)) {
            return cache2.get(key);
          }
          var result = func.apply(this, args);
          memoized.cache = cache2.set(key, result) || cache2;
          return result;
        };
        memoized.cache = new (memoize.Cache || MapCache)();
        return memoized;
      }
      memoize.Cache = MapCache;
      module.exports = memoize;
    }
  });

  // node_modules/lodash/_memoizeCapped.js
  var require_memoizeCapped = __commonJS({
    "node_modules/lodash/_memoizeCapped.js"(exports, module) {
      var memoize = require_memoize();
      var MAX_MEMOIZE_SIZE = 500;
      function memoizeCapped(func) {
        var result = memoize(func, function(key) {
          if (cache2.size === MAX_MEMOIZE_SIZE) {
            cache2.clear();
          }
          return key;
        });
        var cache2 = result.cache;
        return result;
      }
      module.exports = memoizeCapped;
    }
  });

  // node_modules/lodash/_stringToPath.js
  var require_stringToPath = __commonJS({
    "node_modules/lodash/_stringToPath.js"(exports, module) {
      var memoizeCapped = require_memoizeCapped();
      var rePropName = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g;
      var reEscapeChar = /\\(\\)?/g;
      var stringToPath = memoizeCapped(function(string) {
        var result = [];
        if (string.charCodeAt(0) === 46) {
          result.push("");
        }
        string.replace(rePropName, function(match, number, quote, subString) {
          result.push(quote ? subString.replace(reEscapeChar, "$1") : number || match);
        });
        return result;
      });
      module.exports = stringToPath;
    }
  });

  // node_modules/lodash/_arrayMap.js
  var require_arrayMap = __commonJS({
    "node_modules/lodash/_arrayMap.js"(exports, module) {
      function arrayMap(array, iteratee) {
        var index = -1, length = array == null ? 0 : array.length, result = Array(length);
        while (++index < length) {
          result[index] = iteratee(array[index], index, array);
        }
        return result;
      }
      module.exports = arrayMap;
    }
  });

  // node_modules/lodash/_baseToString.js
  var require_baseToString = __commonJS({
    "node_modules/lodash/_baseToString.js"(exports, module) {
      var Symbol2 = require_Symbol();
      var arrayMap = require_arrayMap();
      var isArray2 = require_isArray();
      var isSymbol = require_isSymbol();
      var INFINITY = 1 / 0;
      var symbolProto = Symbol2 ? Symbol2.prototype : void 0;
      var symbolToString = symbolProto ? symbolProto.toString : void 0;
      function baseToString(value) {
        if (typeof value == "string") {
          return value;
        }
        if (isArray2(value)) {
          return arrayMap(value, baseToString) + "";
        }
        if (isSymbol(value)) {
          return symbolToString ? symbolToString.call(value) : "";
        }
        var result = value + "";
        return result == "0" && 1 / value == -INFINITY ? "-0" : result;
      }
      module.exports = baseToString;
    }
  });

  // node_modules/lodash/toString.js
  var require_toString = __commonJS({
    "node_modules/lodash/toString.js"(exports, module) {
      var baseToString = require_baseToString();
      function toString(value) {
        return value == null ? "" : baseToString(value);
      }
      module.exports = toString;
    }
  });

  // node_modules/lodash/_castPath.js
  var require_castPath = __commonJS({
    "node_modules/lodash/_castPath.js"(exports, module) {
      var isArray2 = require_isArray();
      var isKey = require_isKey();
      var stringToPath = require_stringToPath();
      var toString = require_toString();
      function castPath(value, object) {
        if (isArray2(value)) {
          return value;
        }
        return isKey(value, object) ? [value] : stringToPath(toString(value));
      }
      module.exports = castPath;
    }
  });

  // node_modules/lodash/_toKey.js
  var require_toKey = __commonJS({
    "node_modules/lodash/_toKey.js"(exports, module) {
      var isSymbol = require_isSymbol();
      var INFINITY = 1 / 0;
      function toKey(value) {
        if (typeof value == "string" || isSymbol(value)) {
          return value;
        }
        var result = value + "";
        return result == "0" && 1 / value == -INFINITY ? "-0" : result;
      }
      module.exports = toKey;
    }
  });

  // node_modules/lodash/_baseGet.js
  var require_baseGet = __commonJS({
    "node_modules/lodash/_baseGet.js"(exports, module) {
      var castPath = require_castPath();
      var toKey = require_toKey();
      function baseGet(object, path2) {
        path2 = castPath(path2, object);
        var index = 0, length = path2.length;
        while (object != null && index < length) {
          object = object[toKey(path2[index++])];
        }
        return index && index == length ? object : void 0;
      }
      module.exports = baseGet;
    }
  });

  // node_modules/lodash/get.js
  var require_get = __commonJS({
    "node_modules/lodash/get.js"(exports, module) {
      var baseGet = require_baseGet();
      function get3(object, path2, defaultValue) {
        var result = object == null ? void 0 : baseGet(object, path2);
        return result === void 0 ? defaultValue : result;
      }
      module.exports = get3;
    }
  });

  // node_modules/lodash/_baseHas.js
  var require_baseHas = __commonJS({
    "node_modules/lodash/_baseHas.js"(exports, module) {
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function baseHas(object, key) {
        return object != null && hasOwnProperty.call(object, key);
      }
      module.exports = baseHas;
    }
  });

  // node_modules/lodash/_baseIsArguments.js
  var require_baseIsArguments = __commonJS({
    "node_modules/lodash/_baseIsArguments.js"(exports, module) {
      var baseGetTag = require_baseGetTag();
      var isObjectLike = require_isObjectLike();
      var argsTag = "[object Arguments]";
      function baseIsArguments(value) {
        return isObjectLike(value) && baseGetTag(value) == argsTag;
      }
      module.exports = baseIsArguments;
    }
  });

  // node_modules/lodash/isArguments.js
  var require_isArguments = __commonJS({
    "node_modules/lodash/isArguments.js"(exports, module) {
      var baseIsArguments = require_baseIsArguments();
      var isObjectLike = require_isObjectLike();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      var propertyIsEnumerable = objectProto.propertyIsEnumerable;
      var isArguments = baseIsArguments(/* @__PURE__ */ (function() {
        return arguments;
      })()) ? baseIsArguments : function(value) {
        return isObjectLike(value) && hasOwnProperty.call(value, "callee") && !propertyIsEnumerable.call(value, "callee");
      };
      module.exports = isArguments;
    }
  });

  // node_modules/lodash/_isIndex.js
  var require_isIndex = __commonJS({
    "node_modules/lodash/_isIndex.js"(exports, module) {
      var MAX_SAFE_INTEGER2 = 9007199254740991;
      var reIsUint = /^(?:0|[1-9]\d*)$/;
      function isIndex(value, length) {
        var type = typeof value;
        length = length == null ? MAX_SAFE_INTEGER2 : length;
        return !!length && (type == "number" || type != "symbol" && reIsUint.test(value)) && (value > -1 && value % 1 == 0 && value < length);
      }
      module.exports = isIndex;
    }
  });

  // node_modules/lodash/isLength.js
  var require_isLength = __commonJS({
    "node_modules/lodash/isLength.js"(exports, module) {
      var MAX_SAFE_INTEGER2 = 9007199254740991;
      function isLength(value) {
        return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER2;
      }
      module.exports = isLength;
    }
  });

  // node_modules/lodash/_hasPath.js
  var require_hasPath = __commonJS({
    "node_modules/lodash/_hasPath.js"(exports, module) {
      var castPath = require_castPath();
      var isArguments = require_isArguments();
      var isArray2 = require_isArray();
      var isIndex = require_isIndex();
      var isLength = require_isLength();
      var toKey = require_toKey();
      function hasPath(object, path2, hasFunc) {
        path2 = castPath(path2, object);
        var index = -1, length = path2.length, result = false;
        while (++index < length) {
          var key = toKey(path2[index]);
          if (!(result = object != null && hasFunc(object, key))) {
            break;
          }
          object = object[key];
        }
        if (result || ++index != length) {
          return result;
        }
        length = object == null ? 0 : object.length;
        return !!length && isLength(length) && isIndex(key, length) && (isArray2(object) || isArguments(object));
      }
      module.exports = hasPath;
    }
  });

  // node_modules/lodash/has.js
  var require_has = __commonJS({
    "node_modules/lodash/has.js"(exports, module) {
      var baseHas = require_baseHas();
      var hasPath = require_hasPath();
      function has2(object, path2) {
        return object != null && hasPath(object, path2, baseHas);
      }
      module.exports = has2;
    }
  });

  // node_modules/lodash/_stackClear.js
  var require_stackClear = __commonJS({
    "node_modules/lodash/_stackClear.js"(exports, module) {
      var ListCache = require_ListCache();
      function stackClear() {
        this.__data__ = new ListCache();
        this.size = 0;
      }
      module.exports = stackClear;
    }
  });

  // node_modules/lodash/_stackDelete.js
  var require_stackDelete = __commonJS({
    "node_modules/lodash/_stackDelete.js"(exports, module) {
      function stackDelete(key) {
        var data = this.__data__, result = data["delete"](key);
        this.size = data.size;
        return result;
      }
      module.exports = stackDelete;
    }
  });

  // node_modules/lodash/_stackGet.js
  var require_stackGet = __commonJS({
    "node_modules/lodash/_stackGet.js"(exports, module) {
      function stackGet(key) {
        return this.__data__.get(key);
      }
      module.exports = stackGet;
    }
  });

  // node_modules/lodash/_stackHas.js
  var require_stackHas = __commonJS({
    "node_modules/lodash/_stackHas.js"(exports, module) {
      function stackHas(key) {
        return this.__data__.has(key);
      }
      module.exports = stackHas;
    }
  });

  // node_modules/lodash/_stackSet.js
  var require_stackSet = __commonJS({
    "node_modules/lodash/_stackSet.js"(exports, module) {
      var ListCache = require_ListCache();
      var Map2 = require_Map();
      var MapCache = require_MapCache();
      var LARGE_ARRAY_SIZE = 200;
      function stackSet(key, value) {
        var data = this.__data__;
        if (data instanceof ListCache) {
          var pairs = data.__data__;
          if (!Map2 || pairs.length < LARGE_ARRAY_SIZE - 1) {
            pairs.push([key, value]);
            this.size = ++data.size;
            return this;
          }
          data = this.__data__ = new MapCache(pairs);
        }
        data.set(key, value);
        this.size = data.size;
        return this;
      }
      module.exports = stackSet;
    }
  });

  // node_modules/lodash/_Stack.js
  var require_Stack = __commonJS({
    "node_modules/lodash/_Stack.js"(exports, module) {
      var ListCache = require_ListCache();
      var stackClear = require_stackClear();
      var stackDelete = require_stackDelete();
      var stackGet = require_stackGet();
      var stackHas = require_stackHas();
      var stackSet = require_stackSet();
      function Stack(entries) {
        var data = this.__data__ = new ListCache(entries);
        this.size = data.size;
      }
      Stack.prototype.clear = stackClear;
      Stack.prototype["delete"] = stackDelete;
      Stack.prototype.get = stackGet;
      Stack.prototype.has = stackHas;
      Stack.prototype.set = stackSet;
      module.exports = Stack;
    }
  });

  // node_modules/lodash/_defineProperty.js
  var require_defineProperty = __commonJS({
    "node_modules/lodash/_defineProperty.js"(exports, module) {
      var getNative = require_getNative();
      var defineProperty = (function() {
        try {
          var func = getNative(Object, "defineProperty");
          func({}, "", {});
          return func;
        } catch (e) {
        }
      })();
      module.exports = defineProperty;
    }
  });

  // node_modules/lodash/_baseAssignValue.js
  var require_baseAssignValue = __commonJS({
    "node_modules/lodash/_baseAssignValue.js"(exports, module) {
      var defineProperty = require_defineProperty();
      function baseAssignValue(object, key, value) {
        if (key == "__proto__" && defineProperty) {
          defineProperty(object, key, {
            "configurable": true,
            "enumerable": true,
            "value": value,
            "writable": true
          });
        } else {
          object[key] = value;
        }
      }
      module.exports = baseAssignValue;
    }
  });

  // node_modules/lodash/_assignMergeValue.js
  var require_assignMergeValue = __commonJS({
    "node_modules/lodash/_assignMergeValue.js"(exports, module) {
      var baseAssignValue = require_baseAssignValue();
      var eq = require_eq();
      function assignMergeValue(object, key, value) {
        if (value !== void 0 && !eq(object[key], value) || value === void 0 && !(key in object)) {
          baseAssignValue(object, key, value);
        }
      }
      module.exports = assignMergeValue;
    }
  });

  // node_modules/lodash/_createBaseFor.js
  var require_createBaseFor = __commonJS({
    "node_modules/lodash/_createBaseFor.js"(exports, module) {
      function createBaseFor(fromRight) {
        return function(object, iteratee, keysFunc) {
          var index = -1, iterable = Object(object), props = keysFunc(object), length = props.length;
          while (length--) {
            var key = props[fromRight ? length : ++index];
            if (iteratee(iterable[key], key, iterable) === false) {
              break;
            }
          }
          return object;
        };
      }
      module.exports = createBaseFor;
    }
  });

  // node_modules/lodash/_baseFor.js
  var require_baseFor = __commonJS({
    "node_modules/lodash/_baseFor.js"(exports, module) {
      var createBaseFor = require_createBaseFor();
      var baseFor = createBaseFor();
      module.exports = baseFor;
    }
  });

  // node_modules/lodash/_cloneBuffer.js
  var require_cloneBuffer = __commonJS({
    "node_modules/lodash/_cloneBuffer.js"(exports, module) {
      var root = require_root();
      var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
      var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
      var moduleExports = freeModule && freeModule.exports === freeExports;
      var Buffer2 = moduleExports ? root.Buffer : void 0;
      var allocUnsafe = Buffer2 ? Buffer2.allocUnsafe : void 0;
      function cloneBuffer(buffer, isDeep) {
        if (isDeep) {
          return buffer.slice();
        }
        var length = buffer.length, result = allocUnsafe ? allocUnsafe(length) : new buffer.constructor(length);
        buffer.copy(result);
        return result;
      }
      module.exports = cloneBuffer;
    }
  });

  // node_modules/lodash/_Uint8Array.js
  var require_Uint8Array = __commonJS({
    "node_modules/lodash/_Uint8Array.js"(exports, module) {
      var root = require_root();
      var Uint8Array2 = root.Uint8Array;
      module.exports = Uint8Array2;
    }
  });

  // node_modules/lodash/_cloneArrayBuffer.js
  var require_cloneArrayBuffer = __commonJS({
    "node_modules/lodash/_cloneArrayBuffer.js"(exports, module) {
      var Uint8Array2 = require_Uint8Array();
      function cloneArrayBuffer(arrayBuffer) {
        var result = new arrayBuffer.constructor(arrayBuffer.byteLength);
        new Uint8Array2(result).set(new Uint8Array2(arrayBuffer));
        return result;
      }
      module.exports = cloneArrayBuffer;
    }
  });

  // node_modules/lodash/_cloneTypedArray.js
  var require_cloneTypedArray = __commonJS({
    "node_modules/lodash/_cloneTypedArray.js"(exports, module) {
      var cloneArrayBuffer = require_cloneArrayBuffer();
      function cloneTypedArray(typedArray, isDeep) {
        var buffer = isDeep ? cloneArrayBuffer(typedArray.buffer) : typedArray.buffer;
        return new typedArray.constructor(buffer, typedArray.byteOffset, typedArray.length);
      }
      module.exports = cloneTypedArray;
    }
  });

  // node_modules/lodash/_copyArray.js
  var require_copyArray = __commonJS({
    "node_modules/lodash/_copyArray.js"(exports, module) {
      function copyArray(source, array) {
        var index = -1, length = source.length;
        array || (array = Array(length));
        while (++index < length) {
          array[index] = source[index];
        }
        return array;
      }
      module.exports = copyArray;
    }
  });

  // node_modules/lodash/_baseCreate.js
  var require_baseCreate = __commonJS({
    "node_modules/lodash/_baseCreate.js"(exports, module) {
      var isObject = require_isObject();
      var objectCreate = Object.create;
      var baseCreate = /* @__PURE__ */ (function() {
        function object() {
        }
        return function(proto) {
          if (!isObject(proto)) {
            return {};
          }
          if (objectCreate) {
            return objectCreate(proto);
          }
          object.prototype = proto;
          var result = new object();
          object.prototype = void 0;
          return result;
        };
      })();
      module.exports = baseCreate;
    }
  });

  // node_modules/lodash/_overArg.js
  var require_overArg = __commonJS({
    "node_modules/lodash/_overArg.js"(exports, module) {
      function overArg(func, transform) {
        return function(arg) {
          return func(transform(arg));
        };
      }
      module.exports = overArg;
    }
  });

  // node_modules/lodash/_getPrototype.js
  var require_getPrototype = __commonJS({
    "node_modules/lodash/_getPrototype.js"(exports, module) {
      var overArg = require_overArg();
      var getPrototype = overArg(Object.getPrototypeOf, Object);
      module.exports = getPrototype;
    }
  });

  // node_modules/lodash/_isPrototype.js
  var require_isPrototype = __commonJS({
    "node_modules/lodash/_isPrototype.js"(exports, module) {
      var objectProto = Object.prototype;
      function isPrototype(value) {
        var Ctor = value && value.constructor, proto = typeof Ctor == "function" && Ctor.prototype || objectProto;
        return value === proto;
      }
      module.exports = isPrototype;
    }
  });

  // node_modules/lodash/_initCloneObject.js
  var require_initCloneObject = __commonJS({
    "node_modules/lodash/_initCloneObject.js"(exports, module) {
      var baseCreate = require_baseCreate();
      var getPrototype = require_getPrototype();
      var isPrototype = require_isPrototype();
      function initCloneObject(object) {
        return typeof object.constructor == "function" && !isPrototype(object) ? baseCreate(getPrototype(object)) : {};
      }
      module.exports = initCloneObject;
    }
  });

  // node_modules/lodash/isArrayLike.js
  var require_isArrayLike = __commonJS({
    "node_modules/lodash/isArrayLike.js"(exports, module) {
      var isFunction = require_isFunction();
      var isLength = require_isLength();
      function isArrayLike(value) {
        return value != null && isLength(value.length) && !isFunction(value);
      }
      module.exports = isArrayLike;
    }
  });

  // node_modules/lodash/isArrayLikeObject.js
  var require_isArrayLikeObject = __commonJS({
    "node_modules/lodash/isArrayLikeObject.js"(exports, module) {
      var isArrayLike = require_isArrayLike();
      var isObjectLike = require_isObjectLike();
      function isArrayLikeObject(value) {
        return isObjectLike(value) && isArrayLike(value);
      }
      module.exports = isArrayLikeObject;
    }
  });

  // node_modules/lodash/stubFalse.js
  var require_stubFalse = __commonJS({
    "node_modules/lodash/stubFalse.js"(exports, module) {
      function stubFalse() {
        return false;
      }
      module.exports = stubFalse;
    }
  });

  // node_modules/lodash/isBuffer.js
  var require_isBuffer = __commonJS({
    "node_modules/lodash/isBuffer.js"(exports, module) {
      var root = require_root();
      var stubFalse = require_stubFalse();
      var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
      var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
      var moduleExports = freeModule && freeModule.exports === freeExports;
      var Buffer2 = moduleExports ? root.Buffer : void 0;
      var nativeIsBuffer = Buffer2 ? Buffer2.isBuffer : void 0;
      var isBuffer = nativeIsBuffer || stubFalse;
      module.exports = isBuffer;
    }
  });

  // node_modules/lodash/isPlainObject.js
  var require_isPlainObject = __commonJS({
    "node_modules/lodash/isPlainObject.js"(exports, module) {
      var baseGetTag = require_baseGetTag();
      var getPrototype = require_getPrototype();
      var isObjectLike = require_isObjectLike();
      var objectTag = "[object Object]";
      var funcProto = Function.prototype;
      var objectProto = Object.prototype;
      var funcToString = funcProto.toString;
      var hasOwnProperty = objectProto.hasOwnProperty;
      var objectCtorString = funcToString.call(Object);
      function isPlainObject(value) {
        if (!isObjectLike(value) || baseGetTag(value) != objectTag) {
          return false;
        }
        var proto = getPrototype(value);
        if (proto === null) {
          return true;
        }
        var Ctor = hasOwnProperty.call(proto, "constructor") && proto.constructor;
        return typeof Ctor == "function" && Ctor instanceof Ctor && funcToString.call(Ctor) == objectCtorString;
      }
      module.exports = isPlainObject;
    }
  });

  // node_modules/lodash/_baseIsTypedArray.js
  var require_baseIsTypedArray = __commonJS({
    "node_modules/lodash/_baseIsTypedArray.js"(exports, module) {
      var baseGetTag = require_baseGetTag();
      var isLength = require_isLength();
      var isObjectLike = require_isObjectLike();
      var argsTag = "[object Arguments]";
      var arrayTag = "[object Array]";
      var boolTag = "[object Boolean]";
      var dateTag = "[object Date]";
      var errorTag = "[object Error]";
      var funcTag = "[object Function]";
      var mapTag = "[object Map]";
      var numberTag = "[object Number]";
      var objectTag = "[object Object]";
      var regexpTag = "[object RegExp]";
      var setTag = "[object Set]";
      var stringTag = "[object String]";
      var weakMapTag = "[object WeakMap]";
      var arrayBufferTag = "[object ArrayBuffer]";
      var dataViewTag = "[object DataView]";
      var float32Tag = "[object Float32Array]";
      var float64Tag = "[object Float64Array]";
      var int8Tag = "[object Int8Array]";
      var int16Tag = "[object Int16Array]";
      var int32Tag = "[object Int32Array]";
      var uint8Tag = "[object Uint8Array]";
      var uint8ClampedTag = "[object Uint8ClampedArray]";
      var uint16Tag = "[object Uint16Array]";
      var uint32Tag = "[object Uint32Array]";
      var typedArrayTags = {};
      typedArrayTags[float32Tag] = typedArrayTags[float64Tag] = typedArrayTags[int8Tag] = typedArrayTags[int16Tag] = typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] = typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] = typedArrayTags[uint32Tag] = true;
      typedArrayTags[argsTag] = typedArrayTags[arrayTag] = typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] = typedArrayTags[dataViewTag] = typedArrayTags[dateTag] = typedArrayTags[errorTag] = typedArrayTags[funcTag] = typedArrayTags[mapTag] = typedArrayTags[numberTag] = typedArrayTags[objectTag] = typedArrayTags[regexpTag] = typedArrayTags[setTag] = typedArrayTags[stringTag] = typedArrayTags[weakMapTag] = false;
      function baseIsTypedArray(value) {
        return isObjectLike(value) && isLength(value.length) && !!typedArrayTags[baseGetTag(value)];
      }
      module.exports = baseIsTypedArray;
    }
  });

  // node_modules/lodash/_baseUnary.js
  var require_baseUnary = __commonJS({
    "node_modules/lodash/_baseUnary.js"(exports, module) {
      function baseUnary(func) {
        return function(value) {
          return func(value);
        };
      }
      module.exports = baseUnary;
    }
  });

  // node_modules/lodash/_nodeUtil.js
  var require_nodeUtil = __commonJS({
    "node_modules/lodash/_nodeUtil.js"(exports, module) {
      var freeGlobal = require_freeGlobal();
      var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
      var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
      var moduleExports = freeModule && freeModule.exports === freeExports;
      var freeProcess = moduleExports && freeGlobal.process;
      var nodeUtil = (function() {
        try {
          var types = freeModule && freeModule.require && freeModule.require("util").types;
          if (types) {
            return types;
          }
          return freeProcess && freeProcess.binding && freeProcess.binding("util");
        } catch (e) {
        }
      })();
      module.exports = nodeUtil;
    }
  });

  // node_modules/lodash/isTypedArray.js
  var require_isTypedArray = __commonJS({
    "node_modules/lodash/isTypedArray.js"(exports, module) {
      var baseIsTypedArray = require_baseIsTypedArray();
      var baseUnary = require_baseUnary();
      var nodeUtil = require_nodeUtil();
      var nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;
      var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;
      module.exports = isTypedArray;
    }
  });

  // node_modules/lodash/_safeGet.js
  var require_safeGet = __commonJS({
    "node_modules/lodash/_safeGet.js"(exports, module) {
      function safeGet(object, key) {
        if (key === "constructor" && typeof object[key] === "function") {
          return;
        }
        if (key == "__proto__") {
          return;
        }
        return object[key];
      }
      module.exports = safeGet;
    }
  });

  // node_modules/lodash/_assignValue.js
  var require_assignValue = __commonJS({
    "node_modules/lodash/_assignValue.js"(exports, module) {
      var baseAssignValue = require_baseAssignValue();
      var eq = require_eq();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function assignValue(object, key, value) {
        var objValue = object[key];
        if (!(hasOwnProperty.call(object, key) && eq(objValue, value)) || value === void 0 && !(key in object)) {
          baseAssignValue(object, key, value);
        }
      }
      module.exports = assignValue;
    }
  });

  // node_modules/lodash/_copyObject.js
  var require_copyObject = __commonJS({
    "node_modules/lodash/_copyObject.js"(exports, module) {
      var assignValue = require_assignValue();
      var baseAssignValue = require_baseAssignValue();
      function copyObject(source, props, object, customizer) {
        var isNew = !object;
        object || (object = {});
        var index = -1, length = props.length;
        while (++index < length) {
          var key = props[index];
          var newValue = customizer ? customizer(object[key], source[key], key, object, source) : void 0;
          if (newValue === void 0) {
            newValue = source[key];
          }
          if (isNew) {
            baseAssignValue(object, key, newValue);
          } else {
            assignValue(object, key, newValue);
          }
        }
        return object;
      }
      module.exports = copyObject;
    }
  });

  // node_modules/lodash/_baseTimes.js
  var require_baseTimes = __commonJS({
    "node_modules/lodash/_baseTimes.js"(exports, module) {
      function baseTimes(n, iteratee) {
        var index = -1, result = Array(n);
        while (++index < n) {
          result[index] = iteratee(index);
        }
        return result;
      }
      module.exports = baseTimes;
    }
  });

  // node_modules/lodash/_arrayLikeKeys.js
  var require_arrayLikeKeys = __commonJS({
    "node_modules/lodash/_arrayLikeKeys.js"(exports, module) {
      var baseTimes = require_baseTimes();
      var isArguments = require_isArguments();
      var isArray2 = require_isArray();
      var isBuffer = require_isBuffer();
      var isIndex = require_isIndex();
      var isTypedArray = require_isTypedArray();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function arrayLikeKeys(value, inherited) {
        var isArr = isArray2(value), isArg = !isArr && isArguments(value), isBuff = !isArr && !isArg && isBuffer(value), isType = !isArr && !isArg && !isBuff && isTypedArray(value), skipIndexes = isArr || isArg || isBuff || isType, result = skipIndexes ? baseTimes(value.length, String) : [], length = result.length;
        for (var key in value) {
          if ((inherited || hasOwnProperty.call(value, key)) && !(skipIndexes && // Safari 9 has enumerable `arguments.length` in strict mode.
          (key == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
          isBuff && (key == "offset" || key == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
          isType && (key == "buffer" || key == "byteLength" || key == "byteOffset") || // Skip index properties.
          isIndex(key, length)))) {
            result.push(key);
          }
        }
        return result;
      }
      module.exports = arrayLikeKeys;
    }
  });

  // node_modules/lodash/_nativeKeysIn.js
  var require_nativeKeysIn = __commonJS({
    "node_modules/lodash/_nativeKeysIn.js"(exports, module) {
      function nativeKeysIn(object) {
        var result = [];
        if (object != null) {
          for (var key in Object(object)) {
            result.push(key);
          }
        }
        return result;
      }
      module.exports = nativeKeysIn;
    }
  });

  // node_modules/lodash/_baseKeysIn.js
  var require_baseKeysIn = __commonJS({
    "node_modules/lodash/_baseKeysIn.js"(exports, module) {
      var isObject = require_isObject();
      var isPrototype = require_isPrototype();
      var nativeKeysIn = require_nativeKeysIn();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function baseKeysIn(object) {
        if (!isObject(object)) {
          return nativeKeysIn(object);
        }
        var isProto = isPrototype(object), result = [];
        for (var key in object) {
          if (!(key == "constructor" && (isProto || !hasOwnProperty.call(object, key)))) {
            result.push(key);
          }
        }
        return result;
      }
      module.exports = baseKeysIn;
    }
  });

  // node_modules/lodash/keysIn.js
  var require_keysIn = __commonJS({
    "node_modules/lodash/keysIn.js"(exports, module) {
      var arrayLikeKeys = require_arrayLikeKeys();
      var baseKeysIn = require_baseKeysIn();
      var isArrayLike = require_isArrayLike();
      function keysIn(object) {
        return isArrayLike(object) ? arrayLikeKeys(object, true) : baseKeysIn(object);
      }
      module.exports = keysIn;
    }
  });

  // node_modules/lodash/toPlainObject.js
  var require_toPlainObject = __commonJS({
    "node_modules/lodash/toPlainObject.js"(exports, module) {
      var copyObject = require_copyObject();
      var keysIn = require_keysIn();
      function toPlainObject(value) {
        return copyObject(value, keysIn(value));
      }
      module.exports = toPlainObject;
    }
  });

  // node_modules/lodash/_baseMergeDeep.js
  var require_baseMergeDeep = __commonJS({
    "node_modules/lodash/_baseMergeDeep.js"(exports, module) {
      var assignMergeValue = require_assignMergeValue();
      var cloneBuffer = require_cloneBuffer();
      var cloneTypedArray = require_cloneTypedArray();
      var copyArray = require_copyArray();
      var initCloneObject = require_initCloneObject();
      var isArguments = require_isArguments();
      var isArray2 = require_isArray();
      var isArrayLikeObject = require_isArrayLikeObject();
      var isBuffer = require_isBuffer();
      var isFunction = require_isFunction();
      var isObject = require_isObject();
      var isPlainObject = require_isPlainObject();
      var isTypedArray = require_isTypedArray();
      var safeGet = require_safeGet();
      var toPlainObject = require_toPlainObject();
      function baseMergeDeep(object, source, key, srcIndex, mergeFunc, customizer, stack) {
        var objValue = safeGet(object, key), srcValue = safeGet(source, key), stacked = stack.get(srcValue);
        if (stacked) {
          assignMergeValue(object, key, stacked);
          return;
        }
        var newValue = customizer ? customizer(objValue, srcValue, key + "", object, source, stack) : void 0;
        var isCommon = newValue === void 0;
        if (isCommon) {
          var isArr = isArray2(srcValue), isBuff = !isArr && isBuffer(srcValue), isTyped = !isArr && !isBuff && isTypedArray(srcValue);
          newValue = srcValue;
          if (isArr || isBuff || isTyped) {
            if (isArray2(objValue)) {
              newValue = objValue;
            } else if (isArrayLikeObject(objValue)) {
              newValue = copyArray(objValue);
            } else if (isBuff) {
              isCommon = false;
              newValue = cloneBuffer(srcValue, true);
            } else if (isTyped) {
              isCommon = false;
              newValue = cloneTypedArray(srcValue, true);
            } else {
              newValue = [];
            }
          } else if (isPlainObject(srcValue) || isArguments(srcValue)) {
            newValue = objValue;
            if (isArguments(objValue)) {
              newValue = toPlainObject(objValue);
            } else if (!isObject(objValue) || isFunction(objValue)) {
              newValue = initCloneObject(srcValue);
            }
          } else {
            isCommon = false;
          }
        }
        if (isCommon) {
          stack.set(srcValue, newValue);
          mergeFunc(newValue, srcValue, srcIndex, customizer, stack);
          stack["delete"](srcValue);
        }
        assignMergeValue(object, key, newValue);
      }
      module.exports = baseMergeDeep;
    }
  });

  // node_modules/lodash/_baseMerge.js
  var require_baseMerge = __commonJS({
    "node_modules/lodash/_baseMerge.js"(exports, module) {
      var Stack = require_Stack();
      var assignMergeValue = require_assignMergeValue();
      var baseFor = require_baseFor();
      var baseMergeDeep = require_baseMergeDeep();
      var isObject = require_isObject();
      var keysIn = require_keysIn();
      var safeGet = require_safeGet();
      function baseMerge(object, source, srcIndex, customizer, stack) {
        if (object === source) {
          return;
        }
        baseFor(source, function(srcValue, key) {
          stack || (stack = new Stack());
          if (isObject(srcValue)) {
            baseMergeDeep(object, source, key, srcIndex, baseMerge, customizer, stack);
          } else {
            var newValue = customizer ? customizer(safeGet(object, key), srcValue, key + "", object, source, stack) : void 0;
            if (newValue === void 0) {
              newValue = srcValue;
            }
            assignMergeValue(object, key, newValue);
          }
        }, keysIn);
      }
      module.exports = baseMerge;
    }
  });

  // node_modules/lodash/identity.js
  var require_identity = __commonJS({
    "node_modules/lodash/identity.js"(exports, module) {
      function identity(value) {
        return value;
      }
      module.exports = identity;
    }
  });

  // node_modules/lodash/_apply.js
  var require_apply = __commonJS({
    "node_modules/lodash/_apply.js"(exports, module) {
      function apply(func, thisArg, args) {
        switch (args.length) {
          case 0:
            return func.call(thisArg);
          case 1:
            return func.call(thisArg, args[0]);
          case 2:
            return func.call(thisArg, args[0], args[1]);
          case 3:
            return func.call(thisArg, args[0], args[1], args[2]);
        }
        return func.apply(thisArg, args);
      }
      module.exports = apply;
    }
  });

  // node_modules/lodash/_overRest.js
  var require_overRest = __commonJS({
    "node_modules/lodash/_overRest.js"(exports, module) {
      var apply = require_apply();
      var nativeMax = Math.max;
      function overRest(func, start2, transform) {
        start2 = nativeMax(start2 === void 0 ? func.length - 1 : start2, 0);
        return function() {
          var args = arguments, index = -1, length = nativeMax(args.length - start2, 0), array = Array(length);
          while (++index < length) {
            array[index] = args[start2 + index];
          }
          index = -1;
          var otherArgs = Array(start2 + 1);
          while (++index < start2) {
            otherArgs[index] = args[index];
          }
          otherArgs[start2] = transform(array);
          return apply(func, this, otherArgs);
        };
      }
      module.exports = overRest;
    }
  });

  // node_modules/lodash/constant.js
  var require_constant = __commonJS({
    "node_modules/lodash/constant.js"(exports, module) {
      function constant(value) {
        return function() {
          return value;
        };
      }
      module.exports = constant;
    }
  });

  // node_modules/lodash/_baseSetToString.js
  var require_baseSetToString = __commonJS({
    "node_modules/lodash/_baseSetToString.js"(exports, module) {
      var constant = require_constant();
      var defineProperty = require_defineProperty();
      var identity = require_identity();
      var baseSetToString = !defineProperty ? identity : function(func, string) {
        return defineProperty(func, "toString", {
          "configurable": true,
          "enumerable": false,
          "value": constant(string),
          "writable": true
        });
      };
      module.exports = baseSetToString;
    }
  });

  // node_modules/lodash/_shortOut.js
  var require_shortOut = __commonJS({
    "node_modules/lodash/_shortOut.js"(exports, module) {
      var HOT_COUNT = 800;
      var HOT_SPAN = 16;
      var nativeNow = Date.now;
      function shortOut(func) {
        var count = 0, lastCalled = 0;
        return function() {
          var stamp = nativeNow(), remaining = HOT_SPAN - (stamp - lastCalled);
          lastCalled = stamp;
          if (remaining > 0) {
            if (++count >= HOT_COUNT) {
              return arguments[0];
            }
          } else {
            count = 0;
          }
          return func.apply(void 0, arguments);
        };
      }
      module.exports = shortOut;
    }
  });

  // node_modules/lodash/_setToString.js
  var require_setToString = __commonJS({
    "node_modules/lodash/_setToString.js"(exports, module) {
      var baseSetToString = require_baseSetToString();
      var shortOut = require_shortOut();
      var setToString = shortOut(baseSetToString);
      module.exports = setToString;
    }
  });

  // node_modules/lodash/_baseRest.js
  var require_baseRest = __commonJS({
    "node_modules/lodash/_baseRest.js"(exports, module) {
      var identity = require_identity();
      var overRest = require_overRest();
      var setToString = require_setToString();
      function baseRest(func, start2) {
        return setToString(overRest(func, start2, identity), func + "");
      }
      module.exports = baseRest;
    }
  });

  // node_modules/lodash/_isIterateeCall.js
  var require_isIterateeCall = __commonJS({
    "node_modules/lodash/_isIterateeCall.js"(exports, module) {
      var eq = require_eq();
      var isArrayLike = require_isArrayLike();
      var isIndex = require_isIndex();
      var isObject = require_isObject();
      function isIterateeCall(value, index, object) {
        if (!isObject(object)) {
          return false;
        }
        var type = typeof index;
        if (type == "number" ? isArrayLike(object) && isIndex(index, object.length) : type == "string" && index in object) {
          return eq(object[index], value);
        }
        return false;
      }
      module.exports = isIterateeCall;
    }
  });

  // node_modules/lodash/_createAssigner.js
  var require_createAssigner = __commonJS({
    "node_modules/lodash/_createAssigner.js"(exports, module) {
      var baseRest = require_baseRest();
      var isIterateeCall = require_isIterateeCall();
      function createAssigner(assigner) {
        return baseRest(function(object, sources) {
          var index = -1, length = sources.length, customizer = length > 1 ? sources[length - 1] : void 0, guard = length > 2 ? sources[2] : void 0;
          customizer = assigner.length > 3 && typeof customizer == "function" ? (length--, customizer) : void 0;
          if (guard && isIterateeCall(sources[0], sources[1], guard)) {
            customizer = length < 3 ? void 0 : customizer;
            length = 1;
          }
          object = Object(object);
          while (++index < length) {
            var source = sources[index];
            if (source) {
              assigner(object, source, index, customizer);
            }
          }
          return object;
        });
      }
      module.exports = createAssigner;
    }
  });

  // node_modules/lodash/merge.js
  var require_merge = __commonJS({
    "node_modules/lodash/merge.js"(exports, module) {
      var baseMerge = require_baseMerge();
      var createAssigner = require_createAssigner();
      var merge2 = createAssigner(function(object, source, srcIndex) {
        baseMerge(object, source, srcIndex);
      });
      module.exports = merge2;
    }
  });

  // node_modules/lodash/_setCacheAdd.js
  var require_setCacheAdd = __commonJS({
    "node_modules/lodash/_setCacheAdd.js"(exports, module) {
      var HASH_UNDEFINED = "__lodash_hash_undefined__";
      function setCacheAdd(value) {
        this.__data__.set(value, HASH_UNDEFINED);
        return this;
      }
      module.exports = setCacheAdd;
    }
  });

  // node_modules/lodash/_setCacheHas.js
  var require_setCacheHas = __commonJS({
    "node_modules/lodash/_setCacheHas.js"(exports, module) {
      function setCacheHas(value) {
        return this.__data__.has(value);
      }
      module.exports = setCacheHas;
    }
  });

  // node_modules/lodash/_SetCache.js
  var require_SetCache = __commonJS({
    "node_modules/lodash/_SetCache.js"(exports, module) {
      var MapCache = require_MapCache();
      var setCacheAdd = require_setCacheAdd();
      var setCacheHas = require_setCacheHas();
      function SetCache(values) {
        var index = -1, length = values == null ? 0 : values.length;
        this.__data__ = new MapCache();
        while (++index < length) {
          this.add(values[index]);
        }
      }
      SetCache.prototype.add = SetCache.prototype.push = setCacheAdd;
      SetCache.prototype.has = setCacheHas;
      module.exports = SetCache;
    }
  });

  // node_modules/lodash/_baseFindIndex.js
  var require_baseFindIndex = __commonJS({
    "node_modules/lodash/_baseFindIndex.js"(exports, module) {
      function baseFindIndex(array, predicate, fromIndex, fromRight) {
        var length = array.length, index = fromIndex + (fromRight ? 1 : -1);
        while (fromRight ? index-- : ++index < length) {
          if (predicate(array[index], index, array)) {
            return index;
          }
        }
        return -1;
      }
      module.exports = baseFindIndex;
    }
  });

  // node_modules/lodash/_baseIsNaN.js
  var require_baseIsNaN = __commonJS({
    "node_modules/lodash/_baseIsNaN.js"(exports, module) {
      function baseIsNaN(value) {
        return value !== value;
      }
      module.exports = baseIsNaN;
    }
  });

  // node_modules/lodash/_strictIndexOf.js
  var require_strictIndexOf = __commonJS({
    "node_modules/lodash/_strictIndexOf.js"(exports, module) {
      function strictIndexOf(array, value, fromIndex) {
        var index = fromIndex - 1, length = array.length;
        while (++index < length) {
          if (array[index] === value) {
            return index;
          }
        }
        return -1;
      }
      module.exports = strictIndexOf;
    }
  });

  // node_modules/lodash/_baseIndexOf.js
  var require_baseIndexOf = __commonJS({
    "node_modules/lodash/_baseIndexOf.js"(exports, module) {
      var baseFindIndex = require_baseFindIndex();
      var baseIsNaN = require_baseIsNaN();
      var strictIndexOf = require_strictIndexOf();
      function baseIndexOf(array, value, fromIndex) {
        return value === value ? strictIndexOf(array, value, fromIndex) : baseFindIndex(array, baseIsNaN, fromIndex);
      }
      module.exports = baseIndexOf;
    }
  });

  // node_modules/lodash/_arrayIncludes.js
  var require_arrayIncludes = __commonJS({
    "node_modules/lodash/_arrayIncludes.js"(exports, module) {
      var baseIndexOf = require_baseIndexOf();
      function arrayIncludes(array, value) {
        var length = array == null ? 0 : array.length;
        return !!length && baseIndexOf(array, value, 0) > -1;
      }
      module.exports = arrayIncludes;
    }
  });

  // node_modules/lodash/_arrayIncludesWith.js
  var require_arrayIncludesWith = __commonJS({
    "node_modules/lodash/_arrayIncludesWith.js"(exports, module) {
      function arrayIncludesWith(array, value, comparator) {
        var index = -1, length = array == null ? 0 : array.length;
        while (++index < length) {
          if (comparator(value, array[index])) {
            return true;
          }
        }
        return false;
      }
      module.exports = arrayIncludesWith;
    }
  });

  // node_modules/lodash/_cacheHas.js
  var require_cacheHas = __commonJS({
    "node_modules/lodash/_cacheHas.js"(exports, module) {
      function cacheHas(cache2, key) {
        return cache2.has(key);
      }
      module.exports = cacheHas;
    }
  });

  // node_modules/lodash/_Set.js
  var require_Set = __commonJS({
    "node_modules/lodash/_Set.js"(exports, module) {
      var getNative = require_getNative();
      var root = require_root();
      var Set2 = getNative(root, "Set");
      module.exports = Set2;
    }
  });

  // node_modules/lodash/noop.js
  var require_noop = __commonJS({
    "node_modules/lodash/noop.js"(exports, module) {
      function noop() {
      }
      module.exports = noop;
    }
  });

  // node_modules/lodash/_setToArray.js
  var require_setToArray = __commonJS({
    "node_modules/lodash/_setToArray.js"(exports, module) {
      function setToArray(set) {
        var index = -1, result = Array(set.size);
        set.forEach(function(value) {
          result[++index] = value;
        });
        return result;
      }
      module.exports = setToArray;
    }
  });

  // node_modules/lodash/_createSet.js
  var require_createSet = __commonJS({
    "node_modules/lodash/_createSet.js"(exports, module) {
      var Set2 = require_Set();
      var noop = require_noop();
      var setToArray = require_setToArray();
      var INFINITY = 1 / 0;
      var createSet = !(Set2 && 1 / setToArray(new Set2([, -0]))[1] == INFINITY) ? noop : function(values) {
        return new Set2(values);
      };
      module.exports = createSet;
    }
  });

  // node_modules/lodash/_baseUniq.js
  var require_baseUniq = __commonJS({
    "node_modules/lodash/_baseUniq.js"(exports, module) {
      var SetCache = require_SetCache();
      var arrayIncludes = require_arrayIncludes();
      var arrayIncludesWith = require_arrayIncludesWith();
      var cacheHas = require_cacheHas();
      var createSet = require_createSet();
      var setToArray = require_setToArray();
      var LARGE_ARRAY_SIZE = 200;
      function baseUniq(array, iteratee, comparator) {
        var index = -1, includes = arrayIncludes, length = array.length, isCommon = true, result = [], seen = result;
        if (comparator) {
          isCommon = false;
          includes = arrayIncludesWith;
        } else if (length >= LARGE_ARRAY_SIZE) {
          var set = iteratee ? null : createSet(array);
          if (set) {
            return setToArray(set);
          }
          isCommon = false;
          includes = cacheHas;
          seen = new SetCache();
        } else {
          seen = iteratee ? [] : result;
        }
        outer:
          while (++index < length) {
            var value = array[index], computed = iteratee ? iteratee(value) : value;
            value = comparator || value !== 0 ? value : 0;
            if (isCommon && computed === computed) {
              var seenIndex = seen.length;
              while (seenIndex--) {
                if (seen[seenIndex] === computed) {
                  continue outer;
                }
              }
              if (iteratee) {
                seen.push(computed);
              }
              result.push(value);
            } else if (!includes(seen, computed, comparator)) {
              if (seen !== result) {
                seen.push(computed);
              }
              result.push(value);
            }
          }
        return result;
      }
      module.exports = baseUniq;
    }
  });

  // node_modules/lodash/uniq.js
  var require_uniq = __commonJS({
    "node_modules/lodash/uniq.js"(exports, module) {
      var baseUniq = require_baseUniq();
      function uniq2(array) {
        return array && array.length ? baseUniq(array) : [];
      }
      module.exports = uniq2;
    }
  });

  // node_modules/lodash/_baseSlice.js
  var require_baseSlice = __commonJS({
    "node_modules/lodash/_baseSlice.js"(exports, module) {
      function baseSlice(array, start2, end) {
        var index = -1, length = array.length;
        if (start2 < 0) {
          start2 = -start2 > length ? 0 : length + start2;
        }
        end = end > length ? length : end;
        if (end < 0) {
          end += length;
        }
        length = start2 > end ? 0 : end - start2 >>> 0;
        start2 >>>= 0;
        var result = Array(length);
        while (++index < length) {
          result[index] = array[index + start2];
        }
        return result;
      }
      module.exports = baseSlice;
    }
  });

  // node_modules/lodash/_castSlice.js
  var require_castSlice = __commonJS({
    "node_modules/lodash/_castSlice.js"(exports, module) {
      var baseSlice = require_baseSlice();
      function castSlice(array, start2, end) {
        var length = array.length;
        end = end === void 0 ? length : end;
        return !start2 && end >= length ? array : baseSlice(array, start2, end);
      }
      module.exports = castSlice;
    }
  });

  // node_modules/lodash/_hasUnicode.js
  var require_hasUnicode = __commonJS({
    "node_modules/lodash/_hasUnicode.js"(exports, module) {
      var rsAstralRange = "\\ud800-\\udfff";
      var rsComboMarksRange = "\\u0300-\\u036f";
      var reComboHalfMarksRange = "\\ufe20-\\ufe2f";
      var rsComboSymbolsRange = "\\u20d0-\\u20ff";
      var rsComboRange = rsComboMarksRange + reComboHalfMarksRange + rsComboSymbolsRange;
      var rsVarRange = "\\ufe0e\\ufe0f";
      var rsZWJ = "\\u200d";
      var reHasUnicode = RegExp("[" + rsZWJ + rsAstralRange + rsComboRange + rsVarRange + "]");
      function hasUnicode(string) {
        return reHasUnicode.test(string);
      }
      module.exports = hasUnicode;
    }
  });

  // node_modules/lodash/_asciiToArray.js
  var require_asciiToArray = __commonJS({
    "node_modules/lodash/_asciiToArray.js"(exports, module) {
      function asciiToArray(string) {
        return string.split("");
      }
      module.exports = asciiToArray;
    }
  });

  // node_modules/lodash/_unicodeToArray.js
  var require_unicodeToArray = __commonJS({
    "node_modules/lodash/_unicodeToArray.js"(exports, module) {
      var rsAstralRange = "\\ud800-\\udfff";
      var rsComboMarksRange = "\\u0300-\\u036f";
      var reComboHalfMarksRange = "\\ufe20-\\ufe2f";
      var rsComboSymbolsRange = "\\u20d0-\\u20ff";
      var rsComboRange = rsComboMarksRange + reComboHalfMarksRange + rsComboSymbolsRange;
      var rsVarRange = "\\ufe0e\\ufe0f";
      var rsAstral = "[" + rsAstralRange + "]";
      var rsCombo = "[" + rsComboRange + "]";
      var rsFitz = "\\ud83c[\\udffb-\\udfff]";
      var rsModifier = "(?:" + rsCombo + "|" + rsFitz + ")";
      var rsNonAstral = "[^" + rsAstralRange + "]";
      var rsRegional = "(?:\\ud83c[\\udde6-\\uddff]){2}";
      var rsSurrPair = "[\\ud800-\\udbff][\\udc00-\\udfff]";
      var rsZWJ = "\\u200d";
      var reOptMod = rsModifier + "?";
      var rsOptVar = "[" + rsVarRange + "]?";
      var rsOptJoin = "(?:" + rsZWJ + "(?:" + [rsNonAstral, rsRegional, rsSurrPair].join("|") + ")" + rsOptVar + reOptMod + ")*";
      var rsSeq = rsOptVar + reOptMod + rsOptJoin;
      var rsSymbol = "(?:" + [rsNonAstral + rsCombo + "?", rsCombo, rsRegional, rsSurrPair, rsAstral].join("|") + ")";
      var reUnicode = RegExp(rsFitz + "(?=" + rsFitz + ")|" + rsSymbol + rsSeq, "g");
      function unicodeToArray(string) {
        return string.match(reUnicode) || [];
      }
      module.exports = unicodeToArray;
    }
  });

  // node_modules/lodash/_stringToArray.js
  var require_stringToArray = __commonJS({
    "node_modules/lodash/_stringToArray.js"(exports, module) {
      var asciiToArray = require_asciiToArray();
      var hasUnicode = require_hasUnicode();
      var unicodeToArray = require_unicodeToArray();
      function stringToArray(string) {
        return hasUnicode(string) ? unicodeToArray(string) : asciiToArray(string);
      }
      module.exports = stringToArray;
    }
  });

  // node_modules/lodash/_createCaseFirst.js
  var require_createCaseFirst = __commonJS({
    "node_modules/lodash/_createCaseFirst.js"(exports, module) {
      var castSlice = require_castSlice();
      var hasUnicode = require_hasUnicode();
      var stringToArray = require_stringToArray();
      var toString = require_toString();
      function createCaseFirst(methodName) {
        return function(string) {
          string = toString(string);
          var strSymbols = hasUnicode(string) ? stringToArray(string) : void 0;
          var chr = strSymbols ? strSymbols[0] : string.charAt(0);
          var trailing = strSymbols ? castSlice(strSymbols, 1).join("") : string.slice(1);
          return chr[methodName]() + trailing;
        };
      }
      module.exports = createCaseFirst;
    }
  });

  // node_modules/lodash/upperFirst.js
  var require_upperFirst = __commonJS({
    "node_modules/lodash/upperFirst.js"(exports, module) {
      var createCaseFirst = require_createCaseFirst();
      var upperFirst = createCaseFirst("toUpperCase");
      module.exports = upperFirst;
    }
  });

  // node_modules/lodash/capitalize.js
  var require_capitalize = __commonJS({
    "node_modules/lodash/capitalize.js"(exports, module) {
      var toString = require_toString();
      var upperFirst = require_upperFirst();
      function capitalize2(string) {
        return upperFirst(toString(string).toLowerCase());
      }
      module.exports = capitalize2;
    }
  });

  // node_modules/lodash/_arrayReduce.js
  var require_arrayReduce = __commonJS({
    "node_modules/lodash/_arrayReduce.js"(exports, module) {
      function arrayReduce(array, iteratee, accumulator, initAccum) {
        var index = -1, length = array == null ? 0 : array.length;
        if (initAccum && length) {
          accumulator = array[++index];
        }
        while (++index < length) {
          accumulator = iteratee(accumulator, array[index], index, array);
        }
        return accumulator;
      }
      module.exports = arrayReduce;
    }
  });

  // node_modules/lodash/_basePropertyOf.js
  var require_basePropertyOf = __commonJS({
    "node_modules/lodash/_basePropertyOf.js"(exports, module) {
      function basePropertyOf(object) {
        return function(key) {
          return object == null ? void 0 : object[key];
        };
      }
      module.exports = basePropertyOf;
    }
  });

  // node_modules/lodash/_deburrLetter.js
  var require_deburrLetter = __commonJS({
    "node_modules/lodash/_deburrLetter.js"(exports, module) {
      var basePropertyOf = require_basePropertyOf();
      var deburredLetters = {
        // Latin-1 Supplement block.
        "\xC0": "A",
        "\xC1": "A",
        "\xC2": "A",
        "\xC3": "A",
        "\xC4": "A",
        "\xC5": "A",
        "\xE0": "a",
        "\xE1": "a",
        "\xE2": "a",
        "\xE3": "a",
        "\xE4": "a",
        "\xE5": "a",
        "\xC7": "C",
        "\xE7": "c",
        "\xD0": "D",
        "\xF0": "d",
        "\xC8": "E",
        "\xC9": "E",
        "\xCA": "E",
        "\xCB": "E",
        "\xE8": "e",
        "\xE9": "e",
        "\xEA": "e",
        "\xEB": "e",
        "\xCC": "I",
        "\xCD": "I",
        "\xCE": "I",
        "\xCF": "I",
        "\xEC": "i",
        "\xED": "i",
        "\xEE": "i",
        "\xEF": "i",
        "\xD1": "N",
        "\xF1": "n",
        "\xD2": "O",
        "\xD3": "O",
        "\xD4": "O",
        "\xD5": "O",
        "\xD6": "O",
        "\xD8": "O",
        "\xF2": "o",
        "\xF3": "o",
        "\xF4": "o",
        "\xF5": "o",
        "\xF6": "o",
        "\xF8": "o",
        "\xD9": "U",
        "\xDA": "U",
        "\xDB": "U",
        "\xDC": "U",
        "\xF9": "u",
        "\xFA": "u",
        "\xFB": "u",
        "\xFC": "u",
        "\xDD": "Y",
        "\xFD": "y",
        "\xFF": "y",
        "\xC6": "Ae",
        "\xE6": "ae",
        "\xDE": "Th",
        "\xFE": "th",
        "\xDF": "ss",
        // Latin Extended-A block.
        "\u0100": "A",
        "\u0102": "A",
        "\u0104": "A",
        "\u0101": "a",
        "\u0103": "a",
        "\u0105": "a",
        "\u0106": "C",
        "\u0108": "C",
        "\u010A": "C",
        "\u010C": "C",
        "\u0107": "c",
        "\u0109": "c",
        "\u010B": "c",
        "\u010D": "c",
        "\u010E": "D",
        "\u0110": "D",
        "\u010F": "d",
        "\u0111": "d",
        "\u0112": "E",
        "\u0114": "E",
        "\u0116": "E",
        "\u0118": "E",
        "\u011A": "E",
        "\u0113": "e",
        "\u0115": "e",
        "\u0117": "e",
        "\u0119": "e",
        "\u011B": "e",
        "\u011C": "G",
        "\u011E": "G",
        "\u0120": "G",
        "\u0122": "G",
        "\u011D": "g",
        "\u011F": "g",
        "\u0121": "g",
        "\u0123": "g",
        "\u0124": "H",
        "\u0126": "H",
        "\u0125": "h",
        "\u0127": "h",
        "\u0128": "I",
        "\u012A": "I",
        "\u012C": "I",
        "\u012E": "I",
        "\u0130": "I",
        "\u0129": "i",
        "\u012B": "i",
        "\u012D": "i",
        "\u012F": "i",
        "\u0131": "i",
        "\u0134": "J",
        "\u0135": "j",
        "\u0136": "K",
        "\u0137": "k",
        "\u0138": "k",
        "\u0139": "L",
        "\u013B": "L",
        "\u013D": "L",
        "\u013F": "L",
        "\u0141": "L",
        "\u013A": "l",
        "\u013C": "l",
        "\u013E": "l",
        "\u0140": "l",
        "\u0142": "l",
        "\u0143": "N",
        "\u0145": "N",
        "\u0147": "N",
        "\u014A": "N",
        "\u0144": "n",
        "\u0146": "n",
        "\u0148": "n",
        "\u014B": "n",
        "\u014C": "O",
        "\u014E": "O",
        "\u0150": "O",
        "\u014D": "o",
        "\u014F": "o",
        "\u0151": "o",
        "\u0154": "R",
        "\u0156": "R",
        "\u0158": "R",
        "\u0155": "r",
        "\u0157": "r",
        "\u0159": "r",
        "\u015A": "S",
        "\u015C": "S",
        "\u015E": "S",
        "\u0160": "S",
        "\u015B": "s",
        "\u015D": "s",
        "\u015F": "s",
        "\u0161": "s",
        "\u0162": "T",
        "\u0164": "T",
        "\u0166": "T",
        "\u0163": "t",
        "\u0165": "t",
        "\u0167": "t",
        "\u0168": "U",
        "\u016A": "U",
        "\u016C": "U",
        "\u016E": "U",
        "\u0170": "U",
        "\u0172": "U",
        "\u0169": "u",
        "\u016B": "u",
        "\u016D": "u",
        "\u016F": "u",
        "\u0171": "u",
        "\u0173": "u",
        "\u0174": "W",
        "\u0175": "w",
        "\u0176": "Y",
        "\u0177": "y",
        "\u0178": "Y",
        "\u0179": "Z",
        "\u017B": "Z",
        "\u017D": "Z",
        "\u017A": "z",
        "\u017C": "z",
        "\u017E": "z",
        "\u0132": "IJ",
        "\u0133": "ij",
        "\u0152": "Oe",
        "\u0153": "oe",
        "\u0149": "'n",
        "\u017F": "s"
      };
      var deburrLetter = basePropertyOf(deburredLetters);
      module.exports = deburrLetter;
    }
  });

  // node_modules/lodash/deburr.js
  var require_deburr = __commonJS({
    "node_modules/lodash/deburr.js"(exports, module) {
      var deburrLetter = require_deburrLetter();
      var toString = require_toString();
      var reLatin = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g;
      var rsComboMarksRange = "\\u0300-\\u036f";
      var reComboHalfMarksRange = "\\ufe20-\\ufe2f";
      var rsComboSymbolsRange = "\\u20d0-\\u20ff";
      var rsComboRange = rsComboMarksRange + reComboHalfMarksRange + rsComboSymbolsRange;
      var rsCombo = "[" + rsComboRange + "]";
      var reComboMark = RegExp(rsCombo, "g");
      function deburr(string) {
        string = toString(string);
        return string && string.replace(reLatin, deburrLetter).replace(reComboMark, "");
      }
      module.exports = deburr;
    }
  });

  // node_modules/lodash/_asciiWords.js
  var require_asciiWords = __commonJS({
    "node_modules/lodash/_asciiWords.js"(exports, module) {
      var reAsciiWord = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g;
      function asciiWords(string) {
        return string.match(reAsciiWord) || [];
      }
      module.exports = asciiWords;
    }
  });

  // node_modules/lodash/_hasUnicodeWord.js
  var require_hasUnicodeWord = __commonJS({
    "node_modules/lodash/_hasUnicodeWord.js"(exports, module) {
      var reHasUnicodeWord = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/;
      function hasUnicodeWord(string) {
        return reHasUnicodeWord.test(string);
      }
      module.exports = hasUnicodeWord;
    }
  });

  // node_modules/lodash/_unicodeWords.js
  var require_unicodeWords = __commonJS({
    "node_modules/lodash/_unicodeWords.js"(exports, module) {
      var rsAstralRange = "\\ud800-\\udfff";
      var rsComboMarksRange = "\\u0300-\\u036f";
      var reComboHalfMarksRange = "\\ufe20-\\ufe2f";
      var rsComboSymbolsRange = "\\u20d0-\\u20ff";
      var rsComboRange = rsComboMarksRange + reComboHalfMarksRange + rsComboSymbolsRange;
      var rsDingbatRange = "\\u2700-\\u27bf";
      var rsLowerRange = "a-z\\xdf-\\xf6\\xf8-\\xff";
      var rsMathOpRange = "\\xac\\xb1\\xd7\\xf7";
      var rsNonCharRange = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf";
      var rsPunctuationRange = "\\u2000-\\u206f";
      var rsSpaceRange = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000";
      var rsUpperRange = "A-Z\\xc0-\\xd6\\xd8-\\xde";
      var rsVarRange = "\\ufe0e\\ufe0f";
      var rsBreakRange = rsMathOpRange + rsNonCharRange + rsPunctuationRange + rsSpaceRange;
      var rsApos = "['\u2019]";
      var rsBreak = "[" + rsBreakRange + "]";
      var rsCombo = "[" + rsComboRange + "]";
      var rsDigits = "\\d+";
      var rsDingbat = "[" + rsDingbatRange + "]";
      var rsLower = "[" + rsLowerRange + "]";
      var rsMisc = "[^" + rsAstralRange + rsBreakRange + rsDigits + rsDingbatRange + rsLowerRange + rsUpperRange + "]";
      var rsFitz = "\\ud83c[\\udffb-\\udfff]";
      var rsModifier = "(?:" + rsCombo + "|" + rsFitz + ")";
      var rsNonAstral = "[^" + rsAstralRange + "]";
      var rsRegional = "(?:\\ud83c[\\udde6-\\uddff]){2}";
      var rsSurrPair = "[\\ud800-\\udbff][\\udc00-\\udfff]";
      var rsUpper = "[" + rsUpperRange + "]";
      var rsZWJ = "\\u200d";
      var rsMiscLower = "(?:" + rsLower + "|" + rsMisc + ")";
      var rsMiscUpper = "(?:" + rsUpper + "|" + rsMisc + ")";
      var rsOptContrLower = "(?:" + rsApos + "(?:d|ll|m|re|s|t|ve))?";
      var rsOptContrUpper = "(?:" + rsApos + "(?:D|LL|M|RE|S|T|VE))?";
      var reOptMod = rsModifier + "?";
      var rsOptVar = "[" + rsVarRange + "]?";
      var rsOptJoin = "(?:" + rsZWJ + "(?:" + [rsNonAstral, rsRegional, rsSurrPair].join("|") + ")" + rsOptVar + reOptMod + ")*";
      var rsOrdLower = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])";
      var rsOrdUpper = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])";
      var rsSeq = rsOptVar + reOptMod + rsOptJoin;
      var rsEmoji = "(?:" + [rsDingbat, rsRegional, rsSurrPair].join("|") + ")" + rsSeq;
      var reUnicodeWord = RegExp([
        rsUpper + "?" + rsLower + "+" + rsOptContrLower + "(?=" + [rsBreak, rsUpper, "$"].join("|") + ")",
        rsMiscUpper + "+" + rsOptContrUpper + "(?=" + [rsBreak, rsUpper + rsMiscLower, "$"].join("|") + ")",
        rsUpper + "?" + rsMiscLower + "+" + rsOptContrLower,
        rsUpper + "+" + rsOptContrUpper,
        rsOrdUpper,
        rsOrdLower,
        rsDigits,
        rsEmoji
      ].join("|"), "g");
      function unicodeWords(string) {
        return string.match(reUnicodeWord) || [];
      }
      module.exports = unicodeWords;
    }
  });

  // node_modules/lodash/words.js
  var require_words = __commonJS({
    "node_modules/lodash/words.js"(exports, module) {
      var asciiWords = require_asciiWords();
      var hasUnicodeWord = require_hasUnicodeWord();
      var toString = require_toString();
      var unicodeWords = require_unicodeWords();
      function words(string, pattern, guard) {
        string = toString(string);
        pattern = guard ? void 0 : pattern;
        if (pattern === void 0) {
          return hasUnicodeWord(string) ? unicodeWords(string) : asciiWords(string);
        }
        return string.match(pattern) || [];
      }
      module.exports = words;
    }
  });

  // node_modules/lodash/_createCompounder.js
  var require_createCompounder = __commonJS({
    "node_modules/lodash/_createCompounder.js"(exports, module) {
      var arrayReduce = require_arrayReduce();
      var deburr = require_deburr();
      var words = require_words();
      var rsApos = "['\u2019]";
      var reApos = RegExp(rsApos, "g");
      function createCompounder(callback) {
        return function(string) {
          return arrayReduce(words(deburr(string).replace(reApos, "")), callback, "");
        };
      }
      module.exports = createCompounder;
    }
  });

  // node_modules/lodash/camelCase.js
  var require_camelCase = __commonJS({
    "node_modules/lodash/camelCase.js"(exports, module) {
      var capitalize2 = require_capitalize();
      var createCompounder = require_createCompounder();
      var camelCase2 = createCompounder(function(result, word, index) {
        word = word.toLowerCase();
        return result + (index ? capitalize2(word) : word);
      });
      module.exports = camelCase2;
    }
  });

  // node_modules/lodash/_baseRepeat.js
  var require_baseRepeat = __commonJS({
    "node_modules/lodash/_baseRepeat.js"(exports, module) {
      var MAX_SAFE_INTEGER2 = 9007199254740991;
      var nativeFloor = Math.floor;
      function baseRepeat(string, n) {
        var result = "";
        if (!string || n < 1 || n > MAX_SAFE_INTEGER2) {
          return result;
        }
        do {
          if (n % 2) {
            result += string;
          }
          n = nativeFloor(n / 2);
          if (n) {
            string += string;
          }
        } while (n);
        return result;
      }
      module.exports = baseRepeat;
    }
  });

  // node_modules/lodash/_trimmedEndIndex.js
  var require_trimmedEndIndex = __commonJS({
    "node_modules/lodash/_trimmedEndIndex.js"(exports, module) {
      var reWhitespace = /\s/;
      function trimmedEndIndex(string) {
        var index = string.length;
        while (index-- && reWhitespace.test(string.charAt(index))) {
        }
        return index;
      }
      module.exports = trimmedEndIndex;
    }
  });

  // node_modules/lodash/_baseTrim.js
  var require_baseTrim = __commonJS({
    "node_modules/lodash/_baseTrim.js"(exports, module) {
      var trimmedEndIndex = require_trimmedEndIndex();
      var reTrimStart = /^\s+/;
      function baseTrim(string) {
        return string ? string.slice(0, trimmedEndIndex(string) + 1).replace(reTrimStart, "") : string;
      }
      module.exports = baseTrim;
    }
  });

  // node_modules/lodash/toNumber.js
  var require_toNumber = __commonJS({
    "node_modules/lodash/toNumber.js"(exports, module) {
      var baseTrim = require_baseTrim();
      var isObject = require_isObject();
      var isSymbol = require_isSymbol();
      var NAN = 0 / 0;
      var reIsBadHex = /^[-+]0x[0-9a-f]+$/i;
      var reIsBinary = /^0b[01]+$/i;
      var reIsOctal = /^0o[0-7]+$/i;
      var freeParseInt = parseInt;
      function toNumber(value) {
        if (typeof value == "number") {
          return value;
        }
        if (isSymbol(value)) {
          return NAN;
        }
        if (isObject(value)) {
          var other = typeof value.valueOf == "function" ? value.valueOf() : value;
          value = isObject(other) ? other + "" : other;
        }
        if (typeof value != "string") {
          return value === 0 ? value : +value;
        }
        value = baseTrim(value);
        var isBinary = reIsBinary.test(value);
        return isBinary || reIsOctal.test(value) ? freeParseInt(value.slice(2), isBinary ? 2 : 8) : reIsBadHex.test(value) ? NAN : +value;
      }
      module.exports = toNumber;
    }
  });

  // node_modules/lodash/toFinite.js
  var require_toFinite = __commonJS({
    "node_modules/lodash/toFinite.js"(exports, module) {
      var toNumber = require_toNumber();
      var INFINITY = 1 / 0;
      var MAX_INTEGER = 17976931348623157e292;
      function toFinite(value) {
        if (!value) {
          return value === 0 ? value : 0;
        }
        value = toNumber(value);
        if (value === INFINITY || value === -INFINITY) {
          var sign = value < 0 ? -1 : 1;
          return sign * MAX_INTEGER;
        }
        return value === value ? value : 0;
      }
      module.exports = toFinite;
    }
  });

  // node_modules/lodash/toInteger.js
  var require_toInteger = __commonJS({
    "node_modules/lodash/toInteger.js"(exports, module) {
      var toFinite = require_toFinite();
      function toInteger(value) {
        var result = toFinite(value), remainder = result % 1;
        return result === result ? remainder ? result - remainder : result : 0;
      }
      module.exports = toInteger;
    }
  });

  // node_modules/lodash/repeat.js
  var require_repeat = __commonJS({
    "node_modules/lodash/repeat.js"(exports, module) {
      var baseRepeat = require_baseRepeat();
      var isIterateeCall = require_isIterateeCall();
      var toInteger = require_toInteger();
      var toString = require_toString();
      function repeat2(string, n, guard) {
        if (guard ? isIterateeCall(string, n, guard) : n === void 0) {
          n = 1;
        } else {
          n = toInteger(n);
        }
        return baseRepeat(toString(string), n);
      }
      module.exports = repeat2;
    }
  });

  // node_modules/lodash/_arrayPush.js
  var require_arrayPush = __commonJS({
    "node_modules/lodash/_arrayPush.js"(exports, module) {
      function arrayPush(array, values) {
        var index = -1, length = values.length, offset = array.length;
        while (++index < length) {
          array[offset + index] = values[index];
        }
        return array;
      }
      module.exports = arrayPush;
    }
  });

  // node_modules/lodash/_isFlattenable.js
  var require_isFlattenable = __commonJS({
    "node_modules/lodash/_isFlattenable.js"(exports, module) {
      var Symbol2 = require_Symbol();
      var isArguments = require_isArguments();
      var isArray2 = require_isArray();
      var spreadableSymbol = Symbol2 ? Symbol2.isConcatSpreadable : void 0;
      function isFlattenable(value) {
        return isArray2(value) || isArguments(value) || !!(spreadableSymbol && value && value[spreadableSymbol]);
      }
      module.exports = isFlattenable;
    }
  });

  // node_modules/lodash/_baseFlatten.js
  var require_baseFlatten = __commonJS({
    "node_modules/lodash/_baseFlatten.js"(exports, module) {
      var arrayPush = require_arrayPush();
      var isFlattenable = require_isFlattenable();
      function baseFlatten(array, depth, predicate, isStrict, result) {
        var index = -1, length = array.length;
        predicate || (predicate = isFlattenable);
        result || (result = []);
        while (++index < length) {
          var value = array[index];
          if (depth > 0 && predicate(value)) {
            if (depth > 1) {
              baseFlatten(value, depth - 1, predicate, isStrict, result);
            } else {
              arrayPush(result, value);
            }
          } else if (!isStrict) {
            result[result.length] = value;
          }
        }
        return result;
      }
      module.exports = baseFlatten;
    }
  });

  // node_modules/lodash/_arraySome.js
  var require_arraySome = __commonJS({
    "node_modules/lodash/_arraySome.js"(exports, module) {
      function arraySome(array, predicate) {
        var index = -1, length = array == null ? 0 : array.length;
        while (++index < length) {
          if (predicate(array[index], index, array)) {
            return true;
          }
        }
        return false;
      }
      module.exports = arraySome;
    }
  });

  // node_modules/lodash/_equalArrays.js
  var require_equalArrays = __commonJS({
    "node_modules/lodash/_equalArrays.js"(exports, module) {
      var SetCache = require_SetCache();
      var arraySome = require_arraySome();
      var cacheHas = require_cacheHas();
      var COMPARE_PARTIAL_FLAG = 1;
      var COMPARE_UNORDERED_FLAG = 2;
      function equalArrays(array, other, bitmask, customizer, equalFunc, stack) {
        var isPartial = bitmask & COMPARE_PARTIAL_FLAG, arrLength = array.length, othLength = other.length;
        if (arrLength != othLength && !(isPartial && othLength > arrLength)) {
          return false;
        }
        var arrStacked = stack.get(array);
        var othStacked = stack.get(other);
        if (arrStacked && othStacked) {
          return arrStacked == other && othStacked == array;
        }
        var index = -1, result = true, seen = bitmask & COMPARE_UNORDERED_FLAG ? new SetCache() : void 0;
        stack.set(array, other);
        stack.set(other, array);
        while (++index < arrLength) {
          var arrValue = array[index], othValue = other[index];
          if (customizer) {
            var compared = isPartial ? customizer(othValue, arrValue, index, other, array, stack) : customizer(arrValue, othValue, index, array, other, stack);
          }
          if (compared !== void 0) {
            if (compared) {
              continue;
            }
            result = false;
            break;
          }
          if (seen) {
            if (!arraySome(other, function(othValue2, othIndex) {
              if (!cacheHas(seen, othIndex) && (arrValue === othValue2 || equalFunc(arrValue, othValue2, bitmask, customizer, stack))) {
                return seen.push(othIndex);
              }
            })) {
              result = false;
              break;
            }
          } else if (!(arrValue === othValue || equalFunc(arrValue, othValue, bitmask, customizer, stack))) {
            result = false;
            break;
          }
        }
        stack["delete"](array);
        stack["delete"](other);
        return result;
      }
      module.exports = equalArrays;
    }
  });

  // node_modules/lodash/_mapToArray.js
  var require_mapToArray = __commonJS({
    "node_modules/lodash/_mapToArray.js"(exports, module) {
      function mapToArray(map) {
        var index = -1, result = Array(map.size);
        map.forEach(function(value, key) {
          result[++index] = [key, value];
        });
        return result;
      }
      module.exports = mapToArray;
    }
  });

  // node_modules/lodash/_equalByTag.js
  var require_equalByTag = __commonJS({
    "node_modules/lodash/_equalByTag.js"(exports, module) {
      var Symbol2 = require_Symbol();
      var Uint8Array2 = require_Uint8Array();
      var eq = require_eq();
      var equalArrays = require_equalArrays();
      var mapToArray = require_mapToArray();
      var setToArray = require_setToArray();
      var COMPARE_PARTIAL_FLAG = 1;
      var COMPARE_UNORDERED_FLAG = 2;
      var boolTag = "[object Boolean]";
      var dateTag = "[object Date]";
      var errorTag = "[object Error]";
      var mapTag = "[object Map]";
      var numberTag = "[object Number]";
      var regexpTag = "[object RegExp]";
      var setTag = "[object Set]";
      var stringTag = "[object String]";
      var symbolTag = "[object Symbol]";
      var arrayBufferTag = "[object ArrayBuffer]";
      var dataViewTag = "[object DataView]";
      var symbolProto = Symbol2 ? Symbol2.prototype : void 0;
      var symbolValueOf = symbolProto ? symbolProto.valueOf : void 0;
      function equalByTag(object, other, tag, bitmask, customizer, equalFunc, stack) {
        switch (tag) {
          case dataViewTag:
            if (object.byteLength != other.byteLength || object.byteOffset != other.byteOffset) {
              return false;
            }
            object = object.buffer;
            other = other.buffer;
          case arrayBufferTag:
            if (object.byteLength != other.byteLength || !equalFunc(new Uint8Array2(object), new Uint8Array2(other))) {
              return false;
            }
            return true;
          case boolTag:
          case dateTag:
          case numberTag:
            return eq(+object, +other);
          case errorTag:
            return object.name == other.name && object.message == other.message;
          case regexpTag:
          case stringTag:
            return object == other + "";
          case mapTag:
            var convert = mapToArray;
          case setTag:
            var isPartial = bitmask & COMPARE_PARTIAL_FLAG;
            convert || (convert = setToArray);
            if (object.size != other.size && !isPartial) {
              return false;
            }
            var stacked = stack.get(object);
            if (stacked) {
              return stacked == other;
            }
            bitmask |= COMPARE_UNORDERED_FLAG;
            stack.set(object, other);
            var result = equalArrays(convert(object), convert(other), bitmask, customizer, equalFunc, stack);
            stack["delete"](object);
            return result;
          case symbolTag:
            if (symbolValueOf) {
              return symbolValueOf.call(object) == symbolValueOf.call(other);
            }
        }
        return false;
      }
      module.exports = equalByTag;
    }
  });

  // node_modules/lodash/_baseGetAllKeys.js
  var require_baseGetAllKeys = __commonJS({
    "node_modules/lodash/_baseGetAllKeys.js"(exports, module) {
      var arrayPush = require_arrayPush();
      var isArray2 = require_isArray();
      function baseGetAllKeys(object, keysFunc, symbolsFunc) {
        var result = keysFunc(object);
        return isArray2(object) ? result : arrayPush(result, symbolsFunc(object));
      }
      module.exports = baseGetAllKeys;
    }
  });

  // node_modules/lodash/_arrayFilter.js
  var require_arrayFilter = __commonJS({
    "node_modules/lodash/_arrayFilter.js"(exports, module) {
      function arrayFilter(array, predicate) {
        var index = -1, length = array == null ? 0 : array.length, resIndex = 0, result = [];
        while (++index < length) {
          var value = array[index];
          if (predicate(value, index, array)) {
            result[resIndex++] = value;
          }
        }
        return result;
      }
      module.exports = arrayFilter;
    }
  });

  // node_modules/lodash/stubArray.js
  var require_stubArray = __commonJS({
    "node_modules/lodash/stubArray.js"(exports, module) {
      function stubArray() {
        return [];
      }
      module.exports = stubArray;
    }
  });

  // node_modules/lodash/_getSymbols.js
  var require_getSymbols = __commonJS({
    "node_modules/lodash/_getSymbols.js"(exports, module) {
      var arrayFilter = require_arrayFilter();
      var stubArray = require_stubArray();
      var objectProto = Object.prototype;
      var propertyIsEnumerable = objectProto.propertyIsEnumerable;
      var nativeGetSymbols = Object.getOwnPropertySymbols;
      var getSymbols = !nativeGetSymbols ? stubArray : function(object) {
        if (object == null) {
          return [];
        }
        object = Object(object);
        return arrayFilter(nativeGetSymbols(object), function(symbol) {
          return propertyIsEnumerable.call(object, symbol);
        });
      };
      module.exports = getSymbols;
    }
  });

  // node_modules/lodash/_nativeKeys.js
  var require_nativeKeys = __commonJS({
    "node_modules/lodash/_nativeKeys.js"(exports, module) {
      var overArg = require_overArg();
      var nativeKeys = overArg(Object.keys, Object);
      module.exports = nativeKeys;
    }
  });

  // node_modules/lodash/_baseKeys.js
  var require_baseKeys = __commonJS({
    "node_modules/lodash/_baseKeys.js"(exports, module) {
      var isPrototype = require_isPrototype();
      var nativeKeys = require_nativeKeys();
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function baseKeys(object) {
        if (!isPrototype(object)) {
          return nativeKeys(object);
        }
        var result = [];
        for (var key in Object(object)) {
          if (hasOwnProperty.call(object, key) && key != "constructor") {
            result.push(key);
          }
        }
        return result;
      }
      module.exports = baseKeys;
    }
  });

  // node_modules/lodash/keys.js
  var require_keys = __commonJS({
    "node_modules/lodash/keys.js"(exports, module) {
      var arrayLikeKeys = require_arrayLikeKeys();
      var baseKeys = require_baseKeys();
      var isArrayLike = require_isArrayLike();
      function keys(object) {
        return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
      }
      module.exports = keys;
    }
  });

  // node_modules/lodash/_getAllKeys.js
  var require_getAllKeys = __commonJS({
    "node_modules/lodash/_getAllKeys.js"(exports, module) {
      var baseGetAllKeys = require_baseGetAllKeys();
      var getSymbols = require_getSymbols();
      var keys = require_keys();
      function getAllKeys(object) {
        return baseGetAllKeys(object, keys, getSymbols);
      }
      module.exports = getAllKeys;
    }
  });

  // node_modules/lodash/_equalObjects.js
  var require_equalObjects = __commonJS({
    "node_modules/lodash/_equalObjects.js"(exports, module) {
      var getAllKeys = require_getAllKeys();
      var COMPARE_PARTIAL_FLAG = 1;
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function equalObjects(object, other, bitmask, customizer, equalFunc, stack) {
        var isPartial = bitmask & COMPARE_PARTIAL_FLAG, objProps = getAllKeys(object), objLength = objProps.length, othProps = getAllKeys(other), othLength = othProps.length;
        if (objLength != othLength && !isPartial) {
          return false;
        }
        var index = objLength;
        while (index--) {
          var key = objProps[index];
          if (!(isPartial ? key in other : hasOwnProperty.call(other, key))) {
            return false;
          }
        }
        var objStacked = stack.get(object);
        var othStacked = stack.get(other);
        if (objStacked && othStacked) {
          return objStacked == other && othStacked == object;
        }
        var result = true;
        stack.set(object, other);
        stack.set(other, object);
        var skipCtor = isPartial;
        while (++index < objLength) {
          key = objProps[index];
          var objValue = object[key], othValue = other[key];
          if (customizer) {
            var compared = isPartial ? customizer(othValue, objValue, key, other, object, stack) : customizer(objValue, othValue, key, object, other, stack);
          }
          if (!(compared === void 0 ? objValue === othValue || equalFunc(objValue, othValue, bitmask, customizer, stack) : compared)) {
            result = false;
            break;
          }
          skipCtor || (skipCtor = key == "constructor");
        }
        if (result && !skipCtor) {
          var objCtor = object.constructor, othCtor = other.constructor;
          if (objCtor != othCtor && ("constructor" in object && "constructor" in other) && !(typeof objCtor == "function" && objCtor instanceof objCtor && typeof othCtor == "function" && othCtor instanceof othCtor)) {
            result = false;
          }
        }
        stack["delete"](object);
        stack["delete"](other);
        return result;
      }
      module.exports = equalObjects;
    }
  });

  // node_modules/lodash/_DataView.js
  var require_DataView = __commonJS({
    "node_modules/lodash/_DataView.js"(exports, module) {
      var getNative = require_getNative();
      var root = require_root();
      var DataView = getNative(root, "DataView");
      module.exports = DataView;
    }
  });

  // node_modules/lodash/_Promise.js
  var require_Promise = __commonJS({
    "node_modules/lodash/_Promise.js"(exports, module) {
      var getNative = require_getNative();
      var root = require_root();
      var Promise2 = getNative(root, "Promise");
      module.exports = Promise2;
    }
  });

  // node_modules/lodash/_WeakMap.js
  var require_WeakMap = __commonJS({
    "node_modules/lodash/_WeakMap.js"(exports, module) {
      var getNative = require_getNative();
      var root = require_root();
      var WeakMap2 = getNative(root, "WeakMap");
      module.exports = WeakMap2;
    }
  });

  // node_modules/lodash/_getTag.js
  var require_getTag = __commonJS({
    "node_modules/lodash/_getTag.js"(exports, module) {
      var DataView = require_DataView();
      var Map2 = require_Map();
      var Promise2 = require_Promise();
      var Set2 = require_Set();
      var WeakMap2 = require_WeakMap();
      var baseGetTag = require_baseGetTag();
      var toSource = require_toSource();
      var mapTag = "[object Map]";
      var objectTag = "[object Object]";
      var promiseTag = "[object Promise]";
      var setTag = "[object Set]";
      var weakMapTag = "[object WeakMap]";
      var dataViewTag = "[object DataView]";
      var dataViewCtorString = toSource(DataView);
      var mapCtorString = toSource(Map2);
      var promiseCtorString = toSource(Promise2);
      var setCtorString = toSource(Set2);
      var weakMapCtorString = toSource(WeakMap2);
      var getTag = baseGetTag;
      if (DataView && getTag(new DataView(new ArrayBuffer(1))) != dataViewTag || Map2 && getTag(new Map2()) != mapTag || Promise2 && getTag(Promise2.resolve()) != promiseTag || Set2 && getTag(new Set2()) != setTag || WeakMap2 && getTag(new WeakMap2()) != weakMapTag) {
        getTag = function(value) {
          var result = baseGetTag(value), Ctor = result == objectTag ? value.constructor : void 0, ctorString = Ctor ? toSource(Ctor) : "";
          if (ctorString) {
            switch (ctorString) {
              case dataViewCtorString:
                return dataViewTag;
              case mapCtorString:
                return mapTag;
              case promiseCtorString:
                return promiseTag;
              case setCtorString:
                return setTag;
              case weakMapCtorString:
                return weakMapTag;
            }
          }
          return result;
        };
      }
      module.exports = getTag;
    }
  });

  // node_modules/lodash/_baseIsEqualDeep.js
  var require_baseIsEqualDeep = __commonJS({
    "node_modules/lodash/_baseIsEqualDeep.js"(exports, module) {
      var Stack = require_Stack();
      var equalArrays = require_equalArrays();
      var equalByTag = require_equalByTag();
      var equalObjects = require_equalObjects();
      var getTag = require_getTag();
      var isArray2 = require_isArray();
      var isBuffer = require_isBuffer();
      var isTypedArray = require_isTypedArray();
      var COMPARE_PARTIAL_FLAG = 1;
      var argsTag = "[object Arguments]";
      var arrayTag = "[object Array]";
      var objectTag = "[object Object]";
      var objectProto = Object.prototype;
      var hasOwnProperty = objectProto.hasOwnProperty;
      function baseIsEqualDeep(object, other, bitmask, customizer, equalFunc, stack) {
        var objIsArr = isArray2(object), othIsArr = isArray2(other), objTag = objIsArr ? arrayTag : getTag(object), othTag = othIsArr ? arrayTag : getTag(other);
        objTag = objTag == argsTag ? objectTag : objTag;
        othTag = othTag == argsTag ? objectTag : othTag;
        var objIsObj = objTag == objectTag, othIsObj = othTag == objectTag, isSameTag = objTag == othTag;
        if (isSameTag && isBuffer(object)) {
          if (!isBuffer(other)) {
            return false;
          }
          objIsArr = true;
          objIsObj = false;
        }
        if (isSameTag && !objIsObj) {
          stack || (stack = new Stack());
          return objIsArr || isTypedArray(object) ? equalArrays(object, other, bitmask, customizer, equalFunc, stack) : equalByTag(object, other, objTag, bitmask, customizer, equalFunc, stack);
        }
        if (!(bitmask & COMPARE_PARTIAL_FLAG)) {
          var objIsWrapped = objIsObj && hasOwnProperty.call(object, "__wrapped__"), othIsWrapped = othIsObj && hasOwnProperty.call(other, "__wrapped__");
          if (objIsWrapped || othIsWrapped) {
            var objUnwrapped = objIsWrapped ? object.value() : object, othUnwrapped = othIsWrapped ? other.value() : other;
            stack || (stack = new Stack());
            return equalFunc(objUnwrapped, othUnwrapped, bitmask, customizer, stack);
          }
        }
        if (!isSameTag) {
          return false;
        }
        stack || (stack = new Stack());
        return equalObjects(object, other, bitmask, customizer, equalFunc, stack);
      }
      module.exports = baseIsEqualDeep;
    }
  });

  // node_modules/lodash/_baseIsEqual.js
  var require_baseIsEqual = __commonJS({
    "node_modules/lodash/_baseIsEqual.js"(exports, module) {
      var baseIsEqualDeep = require_baseIsEqualDeep();
      var isObjectLike = require_isObjectLike();
      function baseIsEqual(value, other, bitmask, customizer, stack) {
        if (value === other) {
          return true;
        }
        if (value == null || other == null || !isObjectLike(value) && !isObjectLike(other)) {
          return value !== value && other !== other;
        }
        return baseIsEqualDeep(value, other, bitmask, customizer, baseIsEqual, stack);
      }
      module.exports = baseIsEqual;
    }
  });

  // node_modules/lodash/_baseIsMatch.js
  var require_baseIsMatch = __commonJS({
    "node_modules/lodash/_baseIsMatch.js"(exports, module) {
      var Stack = require_Stack();
      var baseIsEqual = require_baseIsEqual();
      var COMPARE_PARTIAL_FLAG = 1;
      var COMPARE_UNORDERED_FLAG = 2;
      function baseIsMatch(object, source, matchData, customizer) {
        var index = matchData.length, length = index, noCustomizer = !customizer;
        if (object == null) {
          return !length;
        }
        object = Object(object);
        while (index--) {
          var data = matchData[index];
          if (noCustomizer && data[2] ? data[1] !== object[data[0]] : !(data[0] in object)) {
            return false;
          }
        }
        while (++index < length) {
          data = matchData[index];
          var key = data[0], objValue = object[key], srcValue = data[1];
          if (noCustomizer && data[2]) {
            if (objValue === void 0 && !(key in object)) {
              return false;
            }
          } else {
            var stack = new Stack();
            if (customizer) {
              var result = customizer(objValue, srcValue, key, object, source, stack);
            }
            if (!(result === void 0 ? baseIsEqual(srcValue, objValue, COMPARE_PARTIAL_FLAG | COMPARE_UNORDERED_FLAG, customizer, stack) : result)) {
              return false;
            }
          }
        }
        return true;
      }
      module.exports = baseIsMatch;
    }
  });

  // node_modules/lodash/_isStrictComparable.js
  var require_isStrictComparable = __commonJS({
    "node_modules/lodash/_isStrictComparable.js"(exports, module) {
      var isObject = require_isObject();
      function isStrictComparable(value) {
        return value === value && !isObject(value);
      }
      module.exports = isStrictComparable;
    }
  });

  // node_modules/lodash/_getMatchData.js
  var require_getMatchData = __commonJS({
    "node_modules/lodash/_getMatchData.js"(exports, module) {
      var isStrictComparable = require_isStrictComparable();
      var keys = require_keys();
      function getMatchData(object) {
        var result = keys(object), length = result.length;
        while (length--) {
          var key = result[length], value = object[key];
          result[length] = [key, value, isStrictComparable(value)];
        }
        return result;
      }
      module.exports = getMatchData;
    }
  });

  // node_modules/lodash/_matchesStrictComparable.js
  var require_matchesStrictComparable = __commonJS({
    "node_modules/lodash/_matchesStrictComparable.js"(exports, module) {
      function matchesStrictComparable(key, srcValue) {
        return function(object) {
          if (object == null) {
            return false;
          }
          return object[key] === srcValue && (srcValue !== void 0 || key in Object(object));
        };
      }
      module.exports = matchesStrictComparable;
    }
  });

  // node_modules/lodash/_baseMatches.js
  var require_baseMatches = __commonJS({
    "node_modules/lodash/_baseMatches.js"(exports, module) {
      var baseIsMatch = require_baseIsMatch();
      var getMatchData = require_getMatchData();
      var matchesStrictComparable = require_matchesStrictComparable();
      function baseMatches(source) {
        var matchData = getMatchData(source);
        if (matchData.length == 1 && matchData[0][2]) {
          return matchesStrictComparable(matchData[0][0], matchData[0][1]);
        }
        return function(object) {
          return object === source || baseIsMatch(object, source, matchData);
        };
      }
      module.exports = baseMatches;
    }
  });

  // node_modules/lodash/_baseHasIn.js
  var require_baseHasIn = __commonJS({
    "node_modules/lodash/_baseHasIn.js"(exports, module) {
      function baseHasIn(object, key) {
        return object != null && key in Object(object);
      }
      module.exports = baseHasIn;
    }
  });

  // node_modules/lodash/hasIn.js
  var require_hasIn = __commonJS({
    "node_modules/lodash/hasIn.js"(exports, module) {
      var baseHasIn = require_baseHasIn();
      var hasPath = require_hasPath();
      function hasIn(object, path2) {
        return object != null && hasPath(object, path2, baseHasIn);
      }
      module.exports = hasIn;
    }
  });

  // node_modules/lodash/_baseMatchesProperty.js
  var require_baseMatchesProperty = __commonJS({
    "node_modules/lodash/_baseMatchesProperty.js"(exports, module) {
      var baseIsEqual = require_baseIsEqual();
      var get3 = require_get();
      var hasIn = require_hasIn();
      var isKey = require_isKey();
      var isStrictComparable = require_isStrictComparable();
      var matchesStrictComparable = require_matchesStrictComparable();
      var toKey = require_toKey();
      var COMPARE_PARTIAL_FLAG = 1;
      var COMPARE_UNORDERED_FLAG = 2;
      function baseMatchesProperty(path2, srcValue) {
        if (isKey(path2) && isStrictComparable(srcValue)) {
          return matchesStrictComparable(toKey(path2), srcValue);
        }
        return function(object) {
          var objValue = get3(object, path2);
          return objValue === void 0 && objValue === srcValue ? hasIn(object, path2) : baseIsEqual(srcValue, objValue, COMPARE_PARTIAL_FLAG | COMPARE_UNORDERED_FLAG);
        };
      }
      module.exports = baseMatchesProperty;
    }
  });

  // node_modules/lodash/_baseProperty.js
  var require_baseProperty = __commonJS({
    "node_modules/lodash/_baseProperty.js"(exports, module) {
      function baseProperty(key) {
        return function(object) {
          return object == null ? void 0 : object[key];
        };
      }
      module.exports = baseProperty;
    }
  });

  // node_modules/lodash/_basePropertyDeep.js
  var require_basePropertyDeep = __commonJS({
    "node_modules/lodash/_basePropertyDeep.js"(exports, module) {
      var baseGet = require_baseGet();
      function basePropertyDeep(path2) {
        return function(object) {
          return baseGet(object, path2);
        };
      }
      module.exports = basePropertyDeep;
    }
  });

  // node_modules/lodash/property.js
  var require_property = __commonJS({
    "node_modules/lodash/property.js"(exports, module) {
      var baseProperty = require_baseProperty();
      var basePropertyDeep = require_basePropertyDeep();
      var isKey = require_isKey();
      var toKey = require_toKey();
      function property(path2) {
        return isKey(path2) ? baseProperty(toKey(path2)) : basePropertyDeep(path2);
      }
      module.exports = property;
    }
  });

  // node_modules/lodash/_baseIteratee.js
  var require_baseIteratee = __commonJS({
    "node_modules/lodash/_baseIteratee.js"(exports, module) {
      var baseMatches = require_baseMatches();
      var baseMatchesProperty = require_baseMatchesProperty();
      var identity = require_identity();
      var isArray2 = require_isArray();
      var property = require_property();
      function baseIteratee(value) {
        if (typeof value == "function") {
          return value;
        }
        if (value == null) {
          return identity;
        }
        if (typeof value == "object") {
          return isArray2(value) ? baseMatchesProperty(value[0], value[1]) : baseMatches(value);
        }
        return property(value);
      }
      module.exports = baseIteratee;
    }
  });

  // node_modules/lodash/_baseForOwn.js
  var require_baseForOwn = __commonJS({
    "node_modules/lodash/_baseForOwn.js"(exports, module) {
      var baseFor = require_baseFor();
      var keys = require_keys();
      function baseForOwn(object, iteratee) {
        return object && baseFor(object, iteratee, keys);
      }
      module.exports = baseForOwn;
    }
  });

  // node_modules/lodash/_createBaseEach.js
  var require_createBaseEach = __commonJS({
    "node_modules/lodash/_createBaseEach.js"(exports, module) {
      var isArrayLike = require_isArrayLike();
      function createBaseEach(eachFunc, fromRight) {
        return function(collection, iteratee) {
          if (collection == null) {
            return collection;
          }
          if (!isArrayLike(collection)) {
            return eachFunc(collection, iteratee);
          }
          var length = collection.length, index = fromRight ? length : -1, iterable = Object(collection);
          while (fromRight ? index-- : ++index < length) {
            if (iteratee(iterable[index], index, iterable) === false) {
              break;
            }
          }
          return collection;
        };
      }
      module.exports = createBaseEach;
    }
  });

  // node_modules/lodash/_baseEach.js
  var require_baseEach = __commonJS({
    "node_modules/lodash/_baseEach.js"(exports, module) {
      var baseForOwn = require_baseForOwn();
      var createBaseEach = require_createBaseEach();
      var baseEach = createBaseEach(baseForOwn);
      module.exports = baseEach;
    }
  });

  // node_modules/lodash/_baseMap.js
  var require_baseMap = __commonJS({
    "node_modules/lodash/_baseMap.js"(exports, module) {
      var baseEach = require_baseEach();
      var isArrayLike = require_isArrayLike();
      function baseMap(collection, iteratee) {
        var index = -1, result = isArrayLike(collection) ? Array(collection.length) : [];
        baseEach(collection, function(value, key, collection2) {
          result[++index] = iteratee(value, key, collection2);
        });
        return result;
      }
      module.exports = baseMap;
    }
  });

  // node_modules/lodash/_baseSortBy.js
  var require_baseSortBy = __commonJS({
    "node_modules/lodash/_baseSortBy.js"(exports, module) {
      function baseSortBy(array, comparer) {
        var length = array.length;
        array.sort(comparer);
        while (length--) {
          array[length] = array[length].value;
        }
        return array;
      }
      module.exports = baseSortBy;
    }
  });

  // node_modules/lodash/_compareAscending.js
  var require_compareAscending = __commonJS({
    "node_modules/lodash/_compareAscending.js"(exports, module) {
      var isSymbol = require_isSymbol();
      function compareAscending(value, other) {
        if (value !== other) {
          var valIsDefined = value !== void 0, valIsNull = value === null, valIsReflexive = value === value, valIsSymbol = isSymbol(value);
          var othIsDefined = other !== void 0, othIsNull = other === null, othIsReflexive = other === other, othIsSymbol = isSymbol(other);
          if (!othIsNull && !othIsSymbol && !valIsSymbol && value > other || valIsSymbol && othIsDefined && othIsReflexive && !othIsNull && !othIsSymbol || valIsNull && othIsDefined && othIsReflexive || !valIsDefined && othIsReflexive || !valIsReflexive) {
            return 1;
          }
          if (!valIsNull && !valIsSymbol && !othIsSymbol && value < other || othIsSymbol && valIsDefined && valIsReflexive && !valIsNull && !valIsSymbol || othIsNull && valIsDefined && valIsReflexive || !othIsDefined && valIsReflexive || !othIsReflexive) {
            return -1;
          }
        }
        return 0;
      }
      module.exports = compareAscending;
    }
  });

  // node_modules/lodash/_compareMultiple.js
  var require_compareMultiple = __commonJS({
    "node_modules/lodash/_compareMultiple.js"(exports, module) {
      var compareAscending = require_compareAscending();
      function compareMultiple(object, other, orders) {
        var index = -1, objCriteria = object.criteria, othCriteria = other.criteria, length = objCriteria.length, ordersLength = orders.length;
        while (++index < length) {
          var result = compareAscending(objCriteria[index], othCriteria[index]);
          if (result) {
            if (index >= ordersLength) {
              return result;
            }
            var order = orders[index];
            return result * (order == "desc" ? -1 : 1);
          }
        }
        return object.index - other.index;
      }
      module.exports = compareMultiple;
    }
  });

  // node_modules/lodash/_baseOrderBy.js
  var require_baseOrderBy = __commonJS({
    "node_modules/lodash/_baseOrderBy.js"(exports, module) {
      var arrayMap = require_arrayMap();
      var baseGet = require_baseGet();
      var baseIteratee = require_baseIteratee();
      var baseMap = require_baseMap();
      var baseSortBy = require_baseSortBy();
      var baseUnary = require_baseUnary();
      var compareMultiple = require_compareMultiple();
      var identity = require_identity();
      var isArray2 = require_isArray();
      function baseOrderBy(collection, iteratees, orders) {
        if (iteratees.length) {
          iteratees = arrayMap(iteratees, function(iteratee) {
            if (isArray2(iteratee)) {
              return function(value) {
                return baseGet(value, iteratee.length === 1 ? iteratee[0] : iteratee);
              };
            }
            return iteratee;
          });
        } else {
          iteratees = [identity];
        }
        var index = -1;
        iteratees = arrayMap(iteratees, baseUnary(baseIteratee));
        var result = baseMap(collection, function(value, key, collection2) {
          var criteria = arrayMap(iteratees, function(iteratee) {
            return iteratee(value);
          });
          return { "criteria": criteria, "index": ++index, "value": value };
        });
        return baseSortBy(result, function(object, other) {
          return compareMultiple(object, other, orders);
        });
      }
      module.exports = baseOrderBy;
    }
  });

  // node_modules/lodash/sortBy.js
  var require_sortBy = __commonJS({
    "node_modules/lodash/sortBy.js"(exports, module) {
      var baseFlatten = require_baseFlatten();
      var baseOrderBy = require_baseOrderBy();
      var baseRest = require_baseRest();
      var isIterateeCall = require_isIterateeCall();
      var sortBy2 = baseRest(function(collection, iteratees) {
        if (collection == null) {
          return [];
        }
        var length = iteratees.length;
        if (length > 1 && isIterateeCall(collection, iteratees[0], iteratees[1])) {
          iteratees = [];
        } else if (length > 2 && isIterateeCall(iteratees[0], iteratees[1], iteratees[2])) {
          iteratees = [iteratees[0]];
        }
        return baseOrderBy(collection, baseFlatten(iteratees, 1), []);
      });
      module.exports = sortBy2;
    }
  });

  // node_modules/lodash/_baseZipObject.js
  var require_baseZipObject = __commonJS({
    "node_modules/lodash/_baseZipObject.js"(exports, module) {
      function baseZipObject(props, values, assignFunc) {
        var index = -1, length = props.length, valsLength = values.length, result = {};
        while (++index < length) {
          var value = index < valsLength ? values[index] : void 0;
          assignFunc(result, props[index], value);
        }
        return result;
      }
      module.exports = baseZipObject;
    }
  });

  // node_modules/lodash/zipObject.js
  var require_zipObject = __commonJS({
    "node_modules/lodash/zipObject.js"(exports, module) {
      var assignValue = require_assignValue();
      var baseZipObject = require_baseZipObject();
      function zipObject2(props, values) {
        return baseZipObject(props || [], values || [], assignValue);
      }
      module.exports = zipObject2;
    }
  });

  // node_modules/lodash/_baseRange.js
  var require_baseRange = __commonJS({
    "node_modules/lodash/_baseRange.js"(exports, module) {
      var nativeCeil = Math.ceil;
      var nativeMax = Math.max;
      function baseRange(start2, end, step, fromRight) {
        var index = -1, length = nativeMax(nativeCeil((end - start2) / (step || 1)), 0), result = Array(length);
        while (length--) {
          result[fromRight ? length : ++index] = start2;
          start2 += step;
        }
        return result;
      }
      module.exports = baseRange;
    }
  });

  // node_modules/lodash/_createRange.js
  var require_createRange = __commonJS({
    "node_modules/lodash/_createRange.js"(exports, module) {
      var baseRange = require_baseRange();
      var isIterateeCall = require_isIterateeCall();
      var toFinite = require_toFinite();
      function createRange(fromRight) {
        return function(start2, end, step) {
          if (step && typeof step != "number" && isIterateeCall(start2, end, step)) {
            end = step = void 0;
          }
          start2 = toFinite(start2);
          if (end === void 0) {
            end = start2;
            start2 = 0;
          } else {
            end = toFinite(end);
          }
          step = step === void 0 ? start2 < end ? 1 : -1 : toFinite(step);
          return baseRange(start2, end, step, fromRight);
        };
      }
      module.exports = createRange;
    }
  });

  // node_modules/lodash/range.js
  var require_range = __commonJS({
    "node_modules/lodash/range.js"(exports, module) {
      var createRange = require_createRange();
      var range2 = createRange();
      module.exports = range2;
    }
  });

  // node_modules/@hotwired/turbo/dist/turbo.es2017-esm.js
  (function() {
    if (window.Reflect === void 0 || window.customElements === void 0 || window.customElements.polyfillWrapFlushCallback) {
      return;
    }
    const BuiltInHTMLElement = HTMLElement;
    const wrapperForTheName = {
      HTMLElement: function HTMLElement2() {
        return Reflect.construct(BuiltInHTMLElement, [], this.constructor);
      }
    };
    window.HTMLElement = wrapperForTheName["HTMLElement"];
    HTMLElement.prototype = BuiltInHTMLElement.prototype;
    HTMLElement.prototype.constructor = HTMLElement;
    Object.setPrototypeOf(HTMLElement, BuiltInHTMLElement);
  })();
  (function(prototype) {
    if (typeof prototype.requestSubmit == "function") return;
    prototype.requestSubmit = function(submitter) {
      if (submitter) {
        validateSubmitter(submitter, this);
        submitter.click();
      } else {
        submitter = document.createElement("input");
        submitter.type = "submit";
        submitter.hidden = true;
        this.appendChild(submitter);
        submitter.click();
        this.removeChild(submitter);
      }
    };
    function validateSubmitter(submitter, form) {
      submitter instanceof HTMLElement || raise(TypeError, "parameter 1 is not of type 'HTMLElement'");
      submitter.type == "submit" || raise(TypeError, "The specified element is not a submit button");
      submitter.form == form || raise(DOMException, "The specified element is not owned by this form element", "NotFoundError");
    }
    function raise(errorConstructor, message, name) {
      throw new errorConstructor("Failed to execute 'requestSubmit' on 'HTMLFormElement': " + message + ".", name);
    }
  })(HTMLFormElement.prototype);
  var submittersByForm = /* @__PURE__ */ new WeakMap();
  function findSubmitterFromClickTarget(target) {
    const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
    const candidate = element ? element.closest("input, button") : null;
    return (candidate === null || candidate === void 0 ? void 0 : candidate.type) == "submit" ? candidate : null;
  }
  function clickCaptured(event) {
    const submitter = findSubmitterFromClickTarget(event.target);
    if (submitter && submitter.form) {
      submittersByForm.set(submitter.form, submitter);
    }
  }
  (function() {
    if ("submitter" in Event.prototype)
      return;
    let prototype = window.Event.prototype;
    if ("SubmitEvent" in window && /Apple Computer/.test(navigator.vendor)) {
      prototype = window.SubmitEvent.prototype;
    } else if ("SubmitEvent" in window) {
      return;
    }
    addEventListener("click", clickCaptured, true);
    Object.defineProperty(prototype, "submitter", {
      get() {
        if (this.type == "submit" && this.target instanceof HTMLFormElement) {
          return submittersByForm.get(this.target);
        }
      }
    });
  })();
  var FrameLoadingStyle;
  (function(FrameLoadingStyle2) {
    FrameLoadingStyle2["eager"] = "eager";
    FrameLoadingStyle2["lazy"] = "lazy";
  })(FrameLoadingStyle || (FrameLoadingStyle = {}));
  var FrameElement = class _FrameElement extends HTMLElement {
    static get observedAttributes() {
      return ["disabled", "complete", "loading", "src"];
    }
    constructor() {
      super();
      this.loaded = Promise.resolve();
      this.delegate = new _FrameElement.delegateConstructor(this);
    }
    connectedCallback() {
      this.delegate.connect();
    }
    disconnectedCallback() {
      this.delegate.disconnect();
    }
    reload() {
      return this.delegate.sourceURLReloaded();
    }
    attributeChangedCallback(name) {
      if (name == "loading") {
        this.delegate.loadingStyleChanged();
      } else if (name == "complete") {
        this.delegate.completeChanged();
      } else if (name == "src") {
        this.delegate.sourceURLChanged();
      } else {
        this.delegate.disabledChanged();
      }
    }
    get src() {
      return this.getAttribute("src");
    }
    set src(value) {
      if (value) {
        this.setAttribute("src", value);
      } else {
        this.removeAttribute("src");
      }
    }
    get loading() {
      return frameLoadingStyleFromString(this.getAttribute("loading") || "");
    }
    set loading(value) {
      if (value) {
        this.setAttribute("loading", value);
      } else {
        this.removeAttribute("loading");
      }
    }
    get disabled() {
      return this.hasAttribute("disabled");
    }
    set disabled(value) {
      if (value) {
        this.setAttribute("disabled", "");
      } else {
        this.removeAttribute("disabled");
      }
    }
    get autoscroll() {
      return this.hasAttribute("autoscroll");
    }
    set autoscroll(value) {
      if (value) {
        this.setAttribute("autoscroll", "");
      } else {
        this.removeAttribute("autoscroll");
      }
    }
    get complete() {
      return !this.delegate.isLoading;
    }
    get isActive() {
      return this.ownerDocument === document && !this.isPreview;
    }
    get isPreview() {
      var _a, _b;
      return (_b = (_a = this.ownerDocument) === null || _a === void 0 ? void 0 : _a.documentElement) === null || _b === void 0 ? void 0 : _b.hasAttribute("data-turbo-preview");
    }
  };
  function frameLoadingStyleFromString(style) {
    switch (style.toLowerCase()) {
      case "lazy":
        return FrameLoadingStyle.lazy;
      default:
        return FrameLoadingStyle.eager;
    }
  }
  function expandURL(locatable) {
    return new URL(locatable.toString(), document.baseURI);
  }
  function getAnchor(url) {
    let anchorMatch;
    if (url.hash) {
      return url.hash.slice(1);
    } else if (anchorMatch = url.href.match(/#(.*)$/)) {
      return anchorMatch[1];
    }
  }
  function getAction(form, submitter) {
    const action = (submitter === null || submitter === void 0 ? void 0 : submitter.getAttribute("formaction")) || form.getAttribute("action") || form.action;
    return expandURL(action);
  }
  function getExtension(url) {
    return (getLastPathComponent(url).match(/\.[^.]*$/) || [])[0] || "";
  }
  function isHTML(url) {
    return !!getExtension(url).match(/^(?:|\.(?:htm|html|xhtml|php))$/);
  }
  function isPrefixedBy(baseURL, url) {
    const prefix = getPrefix(url);
    return baseURL.href === expandURL(prefix).href || baseURL.href.startsWith(prefix);
  }
  function locationIsVisitable(location2, rootLocation) {
    return isPrefixedBy(location2, rootLocation) && isHTML(location2);
  }
  function getRequestURL(url) {
    const anchor = getAnchor(url);
    return anchor != null ? url.href.slice(0, -(anchor.length + 1)) : url.href;
  }
  function toCacheKey(url) {
    return getRequestURL(url);
  }
  function urlsAreEqual(left, right) {
    return expandURL(left).href == expandURL(right).href;
  }
  function getPathComponents(url) {
    return url.pathname.split("/").slice(1);
  }
  function getLastPathComponent(url) {
    return getPathComponents(url).slice(-1)[0];
  }
  function getPrefix(url) {
    return addTrailingSlash(url.origin + url.pathname);
  }
  function addTrailingSlash(value) {
    return value.endsWith("/") ? value : value + "/";
  }
  var FetchResponse = class {
    constructor(response) {
      this.response = response;
    }
    get succeeded() {
      return this.response.ok;
    }
    get failed() {
      return !this.succeeded;
    }
    get clientError() {
      return this.statusCode >= 400 && this.statusCode <= 499;
    }
    get serverError() {
      return this.statusCode >= 500 && this.statusCode <= 599;
    }
    get redirected() {
      return this.response.redirected;
    }
    get location() {
      return expandURL(this.response.url);
    }
    get isHTML() {
      return this.contentType && this.contentType.match(/^(?:text\/([^\s;,]+\b)?html|application\/xhtml\+xml)\b/);
    }
    get statusCode() {
      return this.response.status;
    }
    get contentType() {
      return this.header("Content-Type");
    }
    get responseText() {
      return this.response.clone().text();
    }
    get responseHTML() {
      if (this.isHTML) {
        return this.response.clone().text();
      } else {
        return Promise.resolve(void 0);
      }
    }
    header(name) {
      return this.response.headers.get(name);
    }
  };
  function activateScriptElement(element) {
    if (element.getAttribute("data-turbo-eval") == "false") {
      return element;
    } else {
      const createdScriptElement = document.createElement("script");
      const cspNonce = getMetaContent("csp-nonce");
      if (cspNonce) {
        createdScriptElement.nonce = cspNonce;
      }
      createdScriptElement.textContent = element.textContent;
      createdScriptElement.async = false;
      copyElementAttributes(createdScriptElement, element);
      return createdScriptElement;
    }
  }
  function copyElementAttributes(destinationElement, sourceElement) {
    for (const { name, value } of sourceElement.attributes) {
      destinationElement.setAttribute(name, value);
    }
  }
  function createDocumentFragment(html) {
    const template = document.createElement("template");
    template.innerHTML = html;
    return template.content;
  }
  function dispatch(eventName, { target, cancelable, detail } = {}) {
    const event = new CustomEvent(eventName, {
      cancelable,
      bubbles: true,
      composed: true,
      detail
    });
    if (target && target.isConnected) {
      target.dispatchEvent(event);
    } else {
      document.documentElement.dispatchEvent(event);
    }
    return event;
  }
  function nextAnimationFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => resolve()));
  }
  function nextEventLoopTick() {
    return new Promise((resolve) => setTimeout(() => resolve(), 0));
  }
  function nextMicrotask() {
    return Promise.resolve();
  }
  function parseHTMLDocument(html = "") {
    return new DOMParser().parseFromString(html, "text/html");
  }
  function unindent(strings, ...values) {
    const lines = interpolate(strings, values).replace(/^\n/, "").split("\n");
    const match = lines[0].match(/^\s+/);
    const indent = match ? match[0].length : 0;
    return lines.map((line) => line.slice(indent)).join("\n");
  }
  function interpolate(strings, values) {
    return strings.reduce((result, string, i) => {
      const value = values[i] == void 0 ? "" : values[i];
      return result + string + value;
    }, "");
  }
  function uuid() {
    return Array.from({ length: 36 }).map((_, i) => {
      if (i == 8 || i == 13 || i == 18 || i == 23) {
        return "-";
      } else if (i == 14) {
        return "4";
      } else if (i == 19) {
        return (Math.floor(Math.random() * 4) + 8).toString(16);
      } else {
        return Math.floor(Math.random() * 15).toString(16);
      }
    }).join("");
  }
  function getAttribute(attributeName, ...elements) {
    for (const value of elements.map((element) => element === null || element === void 0 ? void 0 : element.getAttribute(attributeName))) {
      if (typeof value == "string")
        return value;
    }
    return null;
  }
  function hasAttribute(attributeName, ...elements) {
    return elements.some((element) => element && element.hasAttribute(attributeName));
  }
  function markAsBusy(...elements) {
    for (const element of elements) {
      if (element.localName == "turbo-frame") {
        element.setAttribute("busy", "");
      }
      element.setAttribute("aria-busy", "true");
    }
  }
  function clearBusyState(...elements) {
    for (const element of elements) {
      if (element.localName == "turbo-frame") {
        element.removeAttribute("busy");
      }
      element.removeAttribute("aria-busy");
    }
  }
  function waitForLoad(element, timeoutInMilliseconds = 2e3) {
    return new Promise((resolve) => {
      const onComplete = () => {
        element.removeEventListener("error", onComplete);
        element.removeEventListener("load", onComplete);
        resolve();
      };
      element.addEventListener("load", onComplete, { once: true });
      element.addEventListener("error", onComplete, { once: true });
      setTimeout(resolve, timeoutInMilliseconds);
    });
  }
  function getHistoryMethodForAction(action) {
    switch (action) {
      case "replace":
        return history.replaceState;
      case "advance":
      case "restore":
        return history.pushState;
    }
  }
  function isAction(action) {
    return action == "advance" || action == "replace" || action == "restore";
  }
  function getVisitAction(...elements) {
    const action = getAttribute("data-turbo-action", ...elements);
    return isAction(action) ? action : null;
  }
  function getMetaElement(name) {
    return document.querySelector(`meta[name="${name}"]`);
  }
  function getMetaContent(name) {
    const element = getMetaElement(name);
    return element && element.content;
  }
  function setMetaContent(name, content) {
    let element = getMetaElement(name);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute("name", name);
      document.head.appendChild(element);
    }
    element.setAttribute("content", content);
    return element;
  }
  function findClosestRecursively(element, selector) {
    var _a;
    if (element instanceof Element) {
      return element.closest(selector) || findClosestRecursively(element.assignedSlot || ((_a = element.getRootNode()) === null || _a === void 0 ? void 0 : _a.host), selector);
    }
  }
  var FetchMethod;
  (function(FetchMethod2) {
    FetchMethod2[FetchMethod2["get"] = 0] = "get";
    FetchMethod2[FetchMethod2["post"] = 1] = "post";
    FetchMethod2[FetchMethod2["put"] = 2] = "put";
    FetchMethod2[FetchMethod2["patch"] = 3] = "patch";
    FetchMethod2[FetchMethod2["delete"] = 4] = "delete";
  })(FetchMethod || (FetchMethod = {}));
  function fetchMethodFromString(method) {
    switch (method.toLowerCase()) {
      case "get":
        return FetchMethod.get;
      case "post":
        return FetchMethod.post;
      case "put":
        return FetchMethod.put;
      case "patch":
        return FetchMethod.patch;
      case "delete":
        return FetchMethod.delete;
    }
  }
  var FetchRequest = class {
    constructor(delegate, method, location2, body = new URLSearchParams(), target = null) {
      this.abortController = new AbortController();
      this.resolveRequestPromise = (_value) => {
      };
      this.delegate = delegate;
      this.method = method;
      this.headers = this.defaultHeaders;
      this.body = body;
      this.url = location2;
      this.target = target;
    }
    get location() {
      return this.url;
    }
    get params() {
      return this.url.searchParams;
    }
    get entries() {
      return this.body ? Array.from(this.body.entries()) : [];
    }
    cancel() {
      this.abortController.abort();
    }
    async perform() {
      const { fetchOptions } = this;
      this.delegate.prepareRequest(this);
      await this.allowRequestToBeIntercepted(fetchOptions);
      try {
        this.delegate.requestStarted(this);
        const response = await fetch(this.url.href, fetchOptions);
        return await this.receive(response);
      } catch (error2) {
        if (error2.name !== "AbortError") {
          if (this.willDelegateErrorHandling(error2)) {
            this.delegate.requestErrored(this, error2);
          }
          throw error2;
        }
      } finally {
        this.delegate.requestFinished(this);
      }
    }
    async receive(response) {
      const fetchResponse = new FetchResponse(response);
      const event = dispatch("turbo:before-fetch-response", {
        cancelable: true,
        detail: { fetchResponse },
        target: this.target
      });
      if (event.defaultPrevented) {
        this.delegate.requestPreventedHandlingResponse(this, fetchResponse);
      } else if (fetchResponse.succeeded) {
        this.delegate.requestSucceededWithResponse(this, fetchResponse);
      } else {
        this.delegate.requestFailedWithResponse(this, fetchResponse);
      }
      return fetchResponse;
    }
    get fetchOptions() {
      var _a;
      return {
        method: FetchMethod[this.method].toUpperCase(),
        credentials: "same-origin",
        headers: this.headers,
        redirect: "follow",
        body: this.isSafe ? null : this.body,
        signal: this.abortSignal,
        referrer: (_a = this.delegate.referrer) === null || _a === void 0 ? void 0 : _a.href
      };
    }
    get defaultHeaders() {
      return {
        Accept: "text/html, application/xhtml+xml"
      };
    }
    get isSafe() {
      return this.method === FetchMethod.get;
    }
    get abortSignal() {
      return this.abortController.signal;
    }
    acceptResponseType(mimeType) {
      this.headers["Accept"] = [mimeType, this.headers["Accept"]].join(", ");
    }
    async allowRequestToBeIntercepted(fetchOptions) {
      const requestInterception = new Promise((resolve) => this.resolveRequestPromise = resolve);
      const event = dispatch("turbo:before-fetch-request", {
        cancelable: true,
        detail: {
          fetchOptions,
          url: this.url,
          resume: this.resolveRequestPromise
        },
        target: this.target
      });
      if (event.defaultPrevented)
        await requestInterception;
    }
    willDelegateErrorHandling(error2) {
      const event = dispatch("turbo:fetch-request-error", {
        target: this.target,
        cancelable: true,
        detail: { request: this, error: error2 }
      });
      return !event.defaultPrevented;
    }
  };
  var AppearanceObserver = class {
    constructor(delegate, element) {
      this.started = false;
      this.intersect = (entries) => {
        const lastEntry = entries.slice(-1)[0];
        if (lastEntry === null || lastEntry === void 0 ? void 0 : lastEntry.isIntersecting) {
          this.delegate.elementAppearedInViewport(this.element);
        }
      };
      this.delegate = delegate;
      this.element = element;
      this.intersectionObserver = new IntersectionObserver(this.intersect);
    }
    start() {
      if (!this.started) {
        this.started = true;
        this.intersectionObserver.observe(this.element);
      }
    }
    stop() {
      if (this.started) {
        this.started = false;
        this.intersectionObserver.unobserve(this.element);
      }
    }
  };
  var StreamMessage = class {
    static wrap(message) {
      if (typeof message == "string") {
        return new this(createDocumentFragment(message));
      } else {
        return message;
      }
    }
    constructor(fragment) {
      this.fragment = importStreamElements(fragment);
    }
  };
  StreamMessage.contentType = "text/vnd.turbo-stream.html";
  function importStreamElements(fragment) {
    for (const element of fragment.querySelectorAll("turbo-stream")) {
      const streamElement = document.importNode(element, true);
      for (const inertScriptElement of streamElement.templateElement.content.querySelectorAll("script")) {
        inertScriptElement.replaceWith(activateScriptElement(inertScriptElement));
      }
      element.replaceWith(streamElement);
    }
    return fragment;
  }
  var FormSubmissionState;
  (function(FormSubmissionState2) {
    FormSubmissionState2[FormSubmissionState2["initialized"] = 0] = "initialized";
    FormSubmissionState2[FormSubmissionState2["requesting"] = 1] = "requesting";
    FormSubmissionState2[FormSubmissionState2["waiting"] = 2] = "waiting";
    FormSubmissionState2[FormSubmissionState2["receiving"] = 3] = "receiving";
    FormSubmissionState2[FormSubmissionState2["stopping"] = 4] = "stopping";
    FormSubmissionState2[FormSubmissionState2["stopped"] = 5] = "stopped";
  })(FormSubmissionState || (FormSubmissionState = {}));
  var FormEnctype;
  (function(FormEnctype2) {
    FormEnctype2["urlEncoded"] = "application/x-www-form-urlencoded";
    FormEnctype2["multipart"] = "multipart/form-data";
    FormEnctype2["plain"] = "text/plain";
  })(FormEnctype || (FormEnctype = {}));
  function formEnctypeFromString(encoding) {
    switch (encoding.toLowerCase()) {
      case FormEnctype.multipart:
        return FormEnctype.multipart;
      case FormEnctype.plain:
        return FormEnctype.plain;
      default:
        return FormEnctype.urlEncoded;
    }
  }
  var FormSubmission = class _FormSubmission {
    static confirmMethod(message, _element, _submitter) {
      return Promise.resolve(confirm(message));
    }
    constructor(delegate, formElement, submitter, mustRedirect = false) {
      this.state = FormSubmissionState.initialized;
      this.delegate = delegate;
      this.formElement = formElement;
      this.submitter = submitter;
      this.formData = buildFormData(formElement, submitter);
      this.location = expandURL(this.action);
      if (this.method == FetchMethod.get) {
        mergeFormDataEntries(this.location, [...this.body.entries()]);
      }
      this.fetchRequest = new FetchRequest(this, this.method, this.location, this.body, this.formElement);
      this.mustRedirect = mustRedirect;
    }
    get method() {
      var _a;
      const method = ((_a = this.submitter) === null || _a === void 0 ? void 0 : _a.getAttribute("formmethod")) || this.formElement.getAttribute("method") || "";
      return fetchMethodFromString(method.toLowerCase()) || FetchMethod.get;
    }
    get action() {
      var _a;
      const formElementAction = typeof this.formElement.action === "string" ? this.formElement.action : null;
      if ((_a = this.submitter) === null || _a === void 0 ? void 0 : _a.hasAttribute("formaction")) {
        return this.submitter.getAttribute("formaction") || "";
      } else {
        return this.formElement.getAttribute("action") || formElementAction || "";
      }
    }
    get body() {
      if (this.enctype == FormEnctype.urlEncoded || this.method == FetchMethod.get) {
        return new URLSearchParams(this.stringFormData);
      } else {
        return this.formData;
      }
    }
    get enctype() {
      var _a;
      return formEnctypeFromString(((_a = this.submitter) === null || _a === void 0 ? void 0 : _a.getAttribute("formenctype")) || this.formElement.enctype);
    }
    get isSafe() {
      return this.fetchRequest.isSafe;
    }
    get stringFormData() {
      return [...this.formData].reduce((entries, [name, value]) => {
        return entries.concat(typeof value == "string" ? [[name, value]] : []);
      }, []);
    }
    async start() {
      const { initialized, requesting } = FormSubmissionState;
      const confirmationMessage = getAttribute("data-turbo-confirm", this.submitter, this.formElement);
      if (typeof confirmationMessage === "string") {
        const answer = await _FormSubmission.confirmMethod(confirmationMessage, this.formElement, this.submitter);
        if (!answer) {
          return;
        }
      }
      if (this.state == initialized) {
        this.state = requesting;
        return this.fetchRequest.perform();
      }
    }
    stop() {
      const { stopping, stopped } = FormSubmissionState;
      if (this.state != stopping && this.state != stopped) {
        this.state = stopping;
        this.fetchRequest.cancel();
        return true;
      }
    }
    prepareRequest(request) {
      if (!request.isSafe) {
        const token = getCookieValue(getMetaContent("csrf-param")) || getMetaContent("csrf-token");
        if (token) {
          request.headers["X-CSRF-Token"] = token;
        }
      }
      if (this.requestAcceptsTurboStreamResponse(request)) {
        request.acceptResponseType(StreamMessage.contentType);
      }
    }
    requestStarted(_request) {
      var _a;
      this.state = FormSubmissionState.waiting;
      (_a = this.submitter) === null || _a === void 0 ? void 0 : _a.setAttribute("disabled", "");
      this.setSubmitsWith();
      dispatch("turbo:submit-start", {
        target: this.formElement,
        detail: { formSubmission: this }
      });
      this.delegate.formSubmissionStarted(this);
    }
    requestPreventedHandlingResponse(request, response) {
      this.result = { success: response.succeeded, fetchResponse: response };
    }
    requestSucceededWithResponse(request, response) {
      if (response.clientError || response.serverError) {
        this.delegate.formSubmissionFailedWithResponse(this, response);
      } else if (this.requestMustRedirect(request) && responseSucceededWithoutRedirect(response)) {
        const error2 = new Error("Form responses must redirect to another location");
        this.delegate.formSubmissionErrored(this, error2);
      } else {
        this.state = FormSubmissionState.receiving;
        this.result = { success: true, fetchResponse: response };
        this.delegate.formSubmissionSucceededWithResponse(this, response);
      }
    }
    requestFailedWithResponse(request, response) {
      this.result = { success: false, fetchResponse: response };
      this.delegate.formSubmissionFailedWithResponse(this, response);
    }
    requestErrored(request, error2) {
      this.result = { success: false, error: error2 };
      this.delegate.formSubmissionErrored(this, error2);
    }
    requestFinished(_request) {
      var _a;
      this.state = FormSubmissionState.stopped;
      (_a = this.submitter) === null || _a === void 0 ? void 0 : _a.removeAttribute("disabled");
      this.resetSubmitterText();
      dispatch("turbo:submit-end", {
        target: this.formElement,
        detail: Object.assign({ formSubmission: this }, this.result)
      });
      this.delegate.formSubmissionFinished(this);
    }
    setSubmitsWith() {
      if (!this.submitter || !this.submitsWith)
        return;
      if (this.submitter.matches("button")) {
        this.originalSubmitText = this.submitter.innerHTML;
        this.submitter.innerHTML = this.submitsWith;
      } else if (this.submitter.matches("input")) {
        const input = this.submitter;
        this.originalSubmitText = input.value;
        input.value = this.submitsWith;
      }
    }
    resetSubmitterText() {
      if (!this.submitter || !this.originalSubmitText)
        return;
      if (this.submitter.matches("button")) {
        this.submitter.innerHTML = this.originalSubmitText;
      } else if (this.submitter.matches("input")) {
        const input = this.submitter;
        input.value = this.originalSubmitText;
      }
    }
    requestMustRedirect(request) {
      return !request.isSafe && this.mustRedirect;
    }
    requestAcceptsTurboStreamResponse(request) {
      return !request.isSafe || hasAttribute("data-turbo-stream", this.submitter, this.formElement);
    }
    get submitsWith() {
      var _a;
      return (_a = this.submitter) === null || _a === void 0 ? void 0 : _a.getAttribute("data-turbo-submits-with");
    }
  };
  function buildFormData(formElement, submitter) {
    const formData = new FormData(formElement);
    const name = submitter === null || submitter === void 0 ? void 0 : submitter.getAttribute("name");
    const value = submitter === null || submitter === void 0 ? void 0 : submitter.getAttribute("value");
    if (name) {
      formData.append(name, value || "");
    }
    return formData;
  }
  function getCookieValue(cookieName) {
    if (cookieName != null) {
      const cookies = document.cookie ? document.cookie.split("; ") : [];
      const cookie = cookies.find((cookie2) => cookie2.startsWith(cookieName));
      if (cookie) {
        const value = cookie.split("=").slice(1).join("=");
        return value ? decodeURIComponent(value) : void 0;
      }
    }
  }
  function responseSucceededWithoutRedirect(response) {
    return response.statusCode == 200 && !response.redirected;
  }
  function mergeFormDataEntries(url, entries) {
    const searchParams = new URLSearchParams();
    for (const [name, value] of entries) {
      if (value instanceof File)
        continue;
      searchParams.append(name, value);
    }
    url.search = searchParams.toString();
    return url;
  }
  var Snapshot = class {
    constructor(element) {
      this.element = element;
    }
    get activeElement() {
      return this.element.ownerDocument.activeElement;
    }
    get children() {
      return [...this.element.children];
    }
    hasAnchor(anchor) {
      return this.getElementForAnchor(anchor) != null;
    }
    getElementForAnchor(anchor) {
      return anchor ? this.element.querySelector(`[id='${anchor}'], a[name='${anchor}']`) : null;
    }
    get isConnected() {
      return this.element.isConnected;
    }
    get firstAutofocusableElement() {
      const inertDisabledOrHidden = "[inert], :disabled, [hidden], details:not([open]), dialog:not([open])";
      for (const element of this.element.querySelectorAll("[autofocus]")) {
        if (element.closest(inertDisabledOrHidden) == null)
          return element;
        else
          continue;
      }
      return null;
    }
    get permanentElements() {
      return queryPermanentElementsAll(this.element);
    }
    getPermanentElementById(id) {
      return getPermanentElementById(this.element, id);
    }
    getPermanentElementMapForSnapshot(snapshot) {
      const permanentElementMap = {};
      for (const currentPermanentElement of this.permanentElements) {
        const { id } = currentPermanentElement;
        const newPermanentElement = snapshot.getPermanentElementById(id);
        if (newPermanentElement) {
          permanentElementMap[id] = [currentPermanentElement, newPermanentElement];
        }
      }
      return permanentElementMap;
    }
  };
  function getPermanentElementById(node, id) {
    return node.querySelector(`#${id}[data-turbo-permanent]`);
  }
  function queryPermanentElementsAll(node) {
    return node.querySelectorAll("[id][data-turbo-permanent]");
  }
  var FormSubmitObserver = class {
    constructor(delegate, eventTarget) {
      this.started = false;
      this.submitCaptured = () => {
        this.eventTarget.removeEventListener("submit", this.submitBubbled, false);
        this.eventTarget.addEventListener("submit", this.submitBubbled, false);
      };
      this.submitBubbled = ((event) => {
        if (!event.defaultPrevented) {
          const form = event.target instanceof HTMLFormElement ? event.target : void 0;
          const submitter = event.submitter || void 0;
          if (form && submissionDoesNotDismissDialog(form, submitter) && submissionDoesNotTargetIFrame(form, submitter) && this.delegate.willSubmitForm(form, submitter)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            this.delegate.formSubmitted(form, submitter);
          }
        }
      });
      this.delegate = delegate;
      this.eventTarget = eventTarget;
    }
    start() {
      if (!this.started) {
        this.eventTarget.addEventListener("submit", this.submitCaptured, true);
        this.started = true;
      }
    }
    stop() {
      if (this.started) {
        this.eventTarget.removeEventListener("submit", this.submitCaptured, true);
        this.started = false;
      }
    }
  };
  function submissionDoesNotDismissDialog(form, submitter) {
    const method = (submitter === null || submitter === void 0 ? void 0 : submitter.getAttribute("formmethod")) || form.getAttribute("method");
    return method != "dialog";
  }
  function submissionDoesNotTargetIFrame(form, submitter) {
    if ((submitter === null || submitter === void 0 ? void 0 : submitter.hasAttribute("formtarget")) || form.hasAttribute("target")) {
      const target = (submitter === null || submitter === void 0 ? void 0 : submitter.getAttribute("formtarget")) || form.target;
      for (const element of document.getElementsByName(target)) {
        if (element instanceof HTMLIFrameElement)
          return false;
      }
      return true;
    } else {
      return true;
    }
  }
  var View = class {
    constructor(delegate, element) {
      this.resolveRenderPromise = (_value) => {
      };
      this.resolveInterceptionPromise = (_value) => {
      };
      this.delegate = delegate;
      this.element = element;
    }
    scrollToAnchor(anchor) {
      const element = this.snapshot.getElementForAnchor(anchor);
      if (element) {
        this.scrollToElement(element);
        this.focusElement(element);
      } else {
        this.scrollToPosition({ x: 0, y: 0 });
      }
    }
    scrollToAnchorFromLocation(location2) {
      this.scrollToAnchor(getAnchor(location2));
    }
    scrollToElement(element) {
      element.scrollIntoView();
    }
    focusElement(element) {
      if (element instanceof HTMLElement) {
        if (element.hasAttribute("tabindex")) {
          element.focus();
        } else {
          element.setAttribute("tabindex", "-1");
          element.focus();
          element.removeAttribute("tabindex");
        }
      }
    }
    scrollToPosition({ x, y }) {
      this.scrollRoot.scrollTo(x, y);
    }
    scrollToTop() {
      this.scrollToPosition({ x: 0, y: 0 });
    }
    get scrollRoot() {
      return window;
    }
    async render(renderer) {
      const { isPreview, shouldRender, newSnapshot: snapshot } = renderer;
      if (shouldRender) {
        try {
          this.renderPromise = new Promise((resolve) => this.resolveRenderPromise = resolve);
          this.renderer = renderer;
          await this.prepareToRenderSnapshot(renderer);
          const renderInterception = new Promise((resolve) => this.resolveInterceptionPromise = resolve);
          const options = { resume: this.resolveInterceptionPromise, render: this.renderer.renderElement };
          const immediateRender = this.delegate.allowsImmediateRender(snapshot, options);
          if (!immediateRender)
            await renderInterception;
          await this.renderSnapshot(renderer);
          this.delegate.viewRenderedSnapshot(snapshot, isPreview);
          this.delegate.preloadOnLoadLinksForView(this.element);
          this.finishRenderingSnapshot(renderer);
        } finally {
          delete this.renderer;
          this.resolveRenderPromise(void 0);
          delete this.renderPromise;
        }
      } else {
        this.invalidate(renderer.reloadReason);
      }
    }
    invalidate(reason) {
      this.delegate.viewInvalidated(reason);
    }
    async prepareToRenderSnapshot(renderer) {
      this.markAsPreview(renderer.isPreview);
      await renderer.prepareToRender();
    }
    markAsPreview(isPreview) {
      if (isPreview) {
        this.element.setAttribute("data-turbo-preview", "");
      } else {
        this.element.removeAttribute("data-turbo-preview");
      }
    }
    async renderSnapshot(renderer) {
      await renderer.render();
    }
    finishRenderingSnapshot(renderer) {
      renderer.finishRendering();
    }
  };
  var FrameView = class extends View {
    missing() {
      this.element.innerHTML = `<strong class="turbo-frame-error">Content missing</strong>`;
    }
    get snapshot() {
      return new Snapshot(this.element);
    }
  };
  var LinkInterceptor = class {
    constructor(delegate, element) {
      this.clickBubbled = (event) => {
        if (this.respondsToEventTarget(event.target)) {
          this.clickEvent = event;
        } else {
          delete this.clickEvent;
        }
      };
      this.linkClicked = ((event) => {
        if (this.clickEvent && this.respondsToEventTarget(event.target) && event.target instanceof Element) {
          if (this.delegate.shouldInterceptLinkClick(event.target, event.detail.url, event.detail.originalEvent)) {
            this.clickEvent.preventDefault();
            event.preventDefault();
            this.delegate.linkClickIntercepted(event.target, event.detail.url, event.detail.originalEvent);
          }
        }
        delete this.clickEvent;
      });
      this.willVisit = ((_event) => {
        delete this.clickEvent;
      });
      this.delegate = delegate;
      this.element = element;
    }
    start() {
      this.element.addEventListener("click", this.clickBubbled);
      document.addEventListener("turbo:click", this.linkClicked);
      document.addEventListener("turbo:before-visit", this.willVisit);
    }
    stop() {
      this.element.removeEventListener("click", this.clickBubbled);
      document.removeEventListener("turbo:click", this.linkClicked);
      document.removeEventListener("turbo:before-visit", this.willVisit);
    }
    respondsToEventTarget(target) {
      const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
      return element && element.closest("turbo-frame, html") == this.element;
    }
  };
  var LinkClickObserver = class {
    constructor(delegate, eventTarget) {
      this.started = false;
      this.clickCaptured = () => {
        this.eventTarget.removeEventListener("click", this.clickBubbled, false);
        this.eventTarget.addEventListener("click", this.clickBubbled, false);
      };
      this.clickBubbled = (event) => {
        if (event instanceof MouseEvent && this.clickEventIsSignificant(event)) {
          const target = event.composedPath && event.composedPath()[0] || event.target;
          const link = this.findLinkFromClickTarget(target);
          if (link && doesNotTargetIFrame(link)) {
            const location2 = this.getLocationForLink(link);
            if (this.delegate.willFollowLinkToLocation(link, location2, event)) {
              event.preventDefault();
              this.delegate.followedLinkToLocation(link, location2);
            }
          }
        }
      };
      this.delegate = delegate;
      this.eventTarget = eventTarget;
    }
    start() {
      if (!this.started) {
        this.eventTarget.addEventListener("click", this.clickCaptured, true);
        this.started = true;
      }
    }
    stop() {
      if (this.started) {
        this.eventTarget.removeEventListener("click", this.clickCaptured, true);
        this.started = false;
      }
    }
    clickEventIsSignificant(event) {
      return !(event.target && event.target.isContentEditable || event.defaultPrevented || event.which > 1 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);
    }
    findLinkFromClickTarget(target) {
      return findClosestRecursively(target, "a[href]:not([target^=_]):not([download])");
    }
    getLocationForLink(link) {
      return expandURL(link.getAttribute("href") || "");
    }
  };
  function doesNotTargetIFrame(anchor) {
    if (anchor.hasAttribute("target")) {
      for (const element of document.getElementsByName(anchor.target)) {
        if (element instanceof HTMLIFrameElement)
          return false;
      }
      return true;
    } else {
      return true;
    }
  }
  var FormLinkClickObserver = class {
    constructor(delegate, element) {
      this.delegate = delegate;
      this.linkInterceptor = new LinkClickObserver(this, element);
    }
    start() {
      this.linkInterceptor.start();
    }
    stop() {
      this.linkInterceptor.stop();
    }
    willFollowLinkToLocation(link, location2, originalEvent) {
      return this.delegate.willSubmitFormLinkToLocation(link, location2, originalEvent) && link.hasAttribute("data-turbo-method");
    }
    followedLinkToLocation(link, location2) {
      const form = document.createElement("form");
      const type = "hidden";
      for (const [name, value] of location2.searchParams) {
        form.append(Object.assign(document.createElement("input"), { type, name, value }));
      }
      const action = Object.assign(location2, { search: "" });
      form.setAttribute("data-turbo", "true");
      form.setAttribute("action", action.href);
      form.setAttribute("hidden", "");
      const method = link.getAttribute("data-turbo-method");
      if (method)
        form.setAttribute("method", method);
      const turboFrame = link.getAttribute("data-turbo-frame");
      if (turboFrame)
        form.setAttribute("data-turbo-frame", turboFrame);
      const turboAction = getVisitAction(link);
      if (turboAction)
        form.setAttribute("data-turbo-action", turboAction);
      const turboConfirm = link.getAttribute("data-turbo-confirm");
      if (turboConfirm)
        form.setAttribute("data-turbo-confirm", turboConfirm);
      const turboStream = link.hasAttribute("data-turbo-stream");
      if (turboStream)
        form.setAttribute("data-turbo-stream", "");
      this.delegate.submittedFormLinkToLocation(link, location2, form);
      document.body.appendChild(form);
      form.addEventListener("turbo:submit-end", () => form.remove(), { once: true });
      requestAnimationFrame(() => form.requestSubmit());
    }
  };
  var Bardo = class {
    static async preservingPermanentElements(delegate, permanentElementMap, callback) {
      const bardo = new this(delegate, permanentElementMap);
      bardo.enter();
      await callback();
      bardo.leave();
    }
    constructor(delegate, permanentElementMap) {
      this.delegate = delegate;
      this.permanentElementMap = permanentElementMap;
    }
    enter() {
      for (const id in this.permanentElementMap) {
        const [currentPermanentElement, newPermanentElement] = this.permanentElementMap[id];
        this.delegate.enteringBardo(currentPermanentElement, newPermanentElement);
        this.replaceNewPermanentElementWithPlaceholder(newPermanentElement);
      }
    }
    leave() {
      for (const id in this.permanentElementMap) {
        const [currentPermanentElement] = this.permanentElementMap[id];
        this.replaceCurrentPermanentElementWithClone(currentPermanentElement);
        this.replacePlaceholderWithPermanentElement(currentPermanentElement);
        this.delegate.leavingBardo(currentPermanentElement);
      }
    }
    replaceNewPermanentElementWithPlaceholder(permanentElement) {
      const placeholder = createPlaceholderForPermanentElement(permanentElement);
      permanentElement.replaceWith(placeholder);
    }
    replaceCurrentPermanentElementWithClone(permanentElement) {
      const clone2 = permanentElement.cloneNode(true);
      permanentElement.replaceWith(clone2);
    }
    replacePlaceholderWithPermanentElement(permanentElement) {
      const placeholder = this.getPlaceholderById(permanentElement.id);
      placeholder === null || placeholder === void 0 ? void 0 : placeholder.replaceWith(permanentElement);
    }
    getPlaceholderById(id) {
      return this.placeholders.find((element) => element.content == id);
    }
    get placeholders() {
      return [...document.querySelectorAll("meta[name=turbo-permanent-placeholder][content]")];
    }
  };
  function createPlaceholderForPermanentElement(permanentElement) {
    const element = document.createElement("meta");
    element.setAttribute("name", "turbo-permanent-placeholder");
    element.setAttribute("content", permanentElement.id);
    return element;
  }
  var Renderer = class {
    constructor(currentSnapshot, newSnapshot, renderElement, isPreview, willRender = true) {
      this.activeElement = null;
      this.currentSnapshot = currentSnapshot;
      this.newSnapshot = newSnapshot;
      this.isPreview = isPreview;
      this.willRender = willRender;
      this.renderElement = renderElement;
      this.promise = new Promise((resolve, reject) => this.resolvingFunctions = { resolve, reject });
    }
    get shouldRender() {
      return true;
    }
    get reloadReason() {
      return;
    }
    prepareToRender() {
      return;
    }
    finishRendering() {
      if (this.resolvingFunctions) {
        this.resolvingFunctions.resolve();
        delete this.resolvingFunctions;
      }
    }
    async preservingPermanentElements(callback) {
      await Bardo.preservingPermanentElements(this, this.permanentElementMap, callback);
    }
    focusFirstAutofocusableElement() {
      const element = this.connectedSnapshot.firstAutofocusableElement;
      if (elementIsFocusable(element)) {
        element.focus();
      }
    }
    enteringBardo(currentPermanentElement) {
      if (this.activeElement)
        return;
      if (currentPermanentElement.contains(this.currentSnapshot.activeElement)) {
        this.activeElement = this.currentSnapshot.activeElement;
      }
    }
    leavingBardo(currentPermanentElement) {
      if (currentPermanentElement.contains(this.activeElement) && this.activeElement instanceof HTMLElement) {
        this.activeElement.focus();
        this.activeElement = null;
      }
    }
    get connectedSnapshot() {
      return this.newSnapshot.isConnected ? this.newSnapshot : this.currentSnapshot;
    }
    get currentElement() {
      return this.currentSnapshot.element;
    }
    get newElement() {
      return this.newSnapshot.element;
    }
    get permanentElementMap() {
      return this.currentSnapshot.getPermanentElementMapForSnapshot(this.newSnapshot);
    }
  };
  function elementIsFocusable(element) {
    return element && typeof element.focus == "function";
  }
  var FrameRenderer = class extends Renderer {
    static renderElement(currentElement, newElement) {
      var _a;
      const destinationRange = document.createRange();
      destinationRange.selectNodeContents(currentElement);
      destinationRange.deleteContents();
      const frameElement = newElement;
      const sourceRange = (_a = frameElement.ownerDocument) === null || _a === void 0 ? void 0 : _a.createRange();
      if (sourceRange) {
        sourceRange.selectNodeContents(frameElement);
        currentElement.appendChild(sourceRange.extractContents());
      }
    }
    constructor(delegate, currentSnapshot, newSnapshot, renderElement, isPreview, willRender = true) {
      super(currentSnapshot, newSnapshot, renderElement, isPreview, willRender);
      this.delegate = delegate;
    }
    get shouldRender() {
      return true;
    }
    async render() {
      await nextAnimationFrame();
      this.preservingPermanentElements(() => {
        this.loadFrameElement();
      });
      this.scrollFrameIntoView();
      await nextAnimationFrame();
      this.focusFirstAutofocusableElement();
      await nextAnimationFrame();
      this.activateScriptElements();
    }
    loadFrameElement() {
      this.delegate.willRenderFrame(this.currentElement, this.newElement);
      this.renderElement(this.currentElement, this.newElement);
    }
    scrollFrameIntoView() {
      if (this.currentElement.autoscroll || this.newElement.autoscroll) {
        const element = this.currentElement.firstElementChild;
        const block = readScrollLogicalPosition(this.currentElement.getAttribute("data-autoscroll-block"), "end");
        const behavior = readScrollBehavior(this.currentElement.getAttribute("data-autoscroll-behavior"), "auto");
        if (element) {
          element.scrollIntoView({ block, behavior });
          return true;
        }
      }
      return false;
    }
    activateScriptElements() {
      for (const inertScriptElement of this.newScriptElements) {
        const activatedScriptElement = activateScriptElement(inertScriptElement);
        inertScriptElement.replaceWith(activatedScriptElement);
      }
    }
    get newScriptElements() {
      return this.currentElement.querySelectorAll("script");
    }
  };
  function readScrollLogicalPosition(value, defaultValue) {
    if (value == "end" || value == "start" || value == "center" || value == "nearest") {
      return value;
    } else {
      return defaultValue;
    }
  }
  function readScrollBehavior(value, defaultValue) {
    if (value == "auto" || value == "smooth") {
      return value;
    } else {
      return defaultValue;
    }
  }
  var ProgressBar = class _ProgressBar {
    static get defaultCSS() {
      return unindent`
      .turbo-progress-bar {
        position: fixed;
        display: block;
        top: 0;
        left: 0;
        height: 3px;
        background: #0076ff;
        z-index: 2147483647;
        transition:
          width ${_ProgressBar.animationDuration}ms ease-out,
          opacity ${_ProgressBar.animationDuration / 2}ms ${_ProgressBar.animationDuration / 2}ms ease-in;
        transform: translate3d(0, 0, 0);
      }
    `;
    }
    constructor() {
      this.hiding = false;
      this.value = 0;
      this.visible = false;
      this.trickle = () => {
        this.setValue(this.value + Math.random() / 100);
      };
      this.stylesheetElement = this.createStylesheetElement();
      this.progressElement = this.createProgressElement();
      this.installStylesheetElement();
      this.setValue(0);
    }
    show() {
      if (!this.visible) {
        this.visible = true;
        this.installProgressElement();
        this.startTrickling();
      }
    }
    hide() {
      if (this.visible && !this.hiding) {
        this.hiding = true;
        this.fadeProgressElement(() => {
          this.uninstallProgressElement();
          this.stopTrickling();
          this.visible = false;
          this.hiding = false;
        });
      }
    }
    setValue(value) {
      this.value = value;
      this.refresh();
    }
    installStylesheetElement() {
      document.head.insertBefore(this.stylesheetElement, document.head.firstChild);
    }
    installProgressElement() {
      this.progressElement.style.width = "0";
      this.progressElement.style.opacity = "1";
      document.documentElement.insertBefore(this.progressElement, document.body);
      this.refresh();
    }
    fadeProgressElement(callback) {
      this.progressElement.style.opacity = "0";
      setTimeout(callback, _ProgressBar.animationDuration * 1.5);
    }
    uninstallProgressElement() {
      if (this.progressElement.parentNode) {
        document.documentElement.removeChild(this.progressElement);
      }
    }
    startTrickling() {
      if (!this.trickleInterval) {
        this.trickleInterval = window.setInterval(this.trickle, _ProgressBar.animationDuration);
      }
    }
    stopTrickling() {
      window.clearInterval(this.trickleInterval);
      delete this.trickleInterval;
    }
    refresh() {
      requestAnimationFrame(() => {
        this.progressElement.style.width = `${10 + this.value * 90}%`;
      });
    }
    createStylesheetElement() {
      const element = document.createElement("style");
      element.type = "text/css";
      element.textContent = _ProgressBar.defaultCSS;
      if (this.cspNonce) {
        element.nonce = this.cspNonce;
      }
      return element;
    }
    createProgressElement() {
      const element = document.createElement("div");
      element.className = "turbo-progress-bar";
      return element;
    }
    get cspNonce() {
      return getMetaContent("csp-nonce");
    }
  };
  ProgressBar.animationDuration = 300;
  var HeadSnapshot = class extends Snapshot {
    constructor() {
      super(...arguments);
      this.detailsByOuterHTML = this.children.filter((element) => !elementIsNoscript(element)).map((element) => elementWithoutNonce(element)).reduce((result, element) => {
        const { outerHTML } = element;
        const details = outerHTML in result ? result[outerHTML] : {
          type: elementType(element),
          tracked: elementIsTracked(element),
          elements: []
        };
        return Object.assign(Object.assign({}, result), { [outerHTML]: Object.assign(Object.assign({}, details), { elements: [...details.elements, element] }) });
      }, {});
    }
    get trackedElementSignature() {
      return Object.keys(this.detailsByOuterHTML).filter((outerHTML) => this.detailsByOuterHTML[outerHTML].tracked).join("");
    }
    getScriptElementsNotInSnapshot(snapshot) {
      return this.getElementsMatchingTypeNotInSnapshot("script", snapshot);
    }
    getStylesheetElementsNotInSnapshot(snapshot) {
      return this.getElementsMatchingTypeNotInSnapshot("stylesheet", snapshot);
    }
    getElementsMatchingTypeNotInSnapshot(matchedType, snapshot) {
      return Object.keys(this.detailsByOuterHTML).filter((outerHTML) => !(outerHTML in snapshot.detailsByOuterHTML)).map((outerHTML) => this.detailsByOuterHTML[outerHTML]).filter(({ type }) => type == matchedType).map(({ elements: [element] }) => element);
    }
    get provisionalElements() {
      return Object.keys(this.detailsByOuterHTML).reduce((result, outerHTML) => {
        const { type, tracked, elements } = this.detailsByOuterHTML[outerHTML];
        if (type == null && !tracked) {
          return [...result, ...elements];
        } else if (elements.length > 1) {
          return [...result, ...elements.slice(1)];
        } else {
          return result;
        }
      }, []);
    }
    getMetaValue(name) {
      const element = this.findMetaElementByName(name);
      return element ? element.getAttribute("content") : null;
    }
    findMetaElementByName(name) {
      return Object.keys(this.detailsByOuterHTML).reduce((result, outerHTML) => {
        const { elements: [element] } = this.detailsByOuterHTML[outerHTML];
        return elementIsMetaElementWithName(element, name) ? element : result;
      }, void 0);
    }
  };
  function elementType(element) {
    if (elementIsScript(element)) {
      return "script";
    } else if (elementIsStylesheet(element)) {
      return "stylesheet";
    }
  }
  function elementIsTracked(element) {
    return element.getAttribute("data-turbo-track") == "reload";
  }
  function elementIsScript(element) {
    const tagName = element.localName;
    return tagName == "script";
  }
  function elementIsNoscript(element) {
    const tagName = element.localName;
    return tagName == "noscript";
  }
  function elementIsStylesheet(element) {
    const tagName = element.localName;
    return tagName == "style" || tagName == "link" && element.getAttribute("rel") == "stylesheet";
  }
  function elementIsMetaElementWithName(element, name) {
    const tagName = element.localName;
    return tagName == "meta" && element.getAttribute("name") == name;
  }
  function elementWithoutNonce(element) {
    if (element.hasAttribute("nonce")) {
      element.setAttribute("nonce", "");
    }
    return element;
  }
  var PageSnapshot = class _PageSnapshot extends Snapshot {
    static fromHTMLString(html = "") {
      return this.fromDocument(parseHTMLDocument(html));
    }
    static fromElement(element) {
      return this.fromDocument(element.ownerDocument);
    }
    static fromDocument({ head, body }) {
      return new this(body, new HeadSnapshot(head));
    }
    constructor(element, headSnapshot) {
      super(element);
      this.headSnapshot = headSnapshot;
    }
    clone() {
      const clonedElement = this.element.cloneNode(true);
      const selectElements = this.element.querySelectorAll("select");
      const clonedSelectElements = clonedElement.querySelectorAll("select");
      for (const [index, source] of selectElements.entries()) {
        const clone2 = clonedSelectElements[index];
        for (const option of clone2.selectedOptions)
          option.selected = false;
        for (const option of source.selectedOptions)
          clone2.options[option.index].selected = true;
      }
      for (const clonedPasswordInput of clonedElement.querySelectorAll('input[type="password"]')) {
        clonedPasswordInput.value = "";
      }
      return new _PageSnapshot(clonedElement, this.headSnapshot);
    }
    get headElement() {
      return this.headSnapshot.element;
    }
    get rootLocation() {
      var _a;
      const root = (_a = this.getSetting("root")) !== null && _a !== void 0 ? _a : "/";
      return expandURL(root);
    }
    get cacheControlValue() {
      return this.getSetting("cache-control");
    }
    get isPreviewable() {
      return this.cacheControlValue != "no-preview";
    }
    get isCacheable() {
      return this.cacheControlValue != "no-cache";
    }
    get isVisitable() {
      return this.getSetting("visit-control") != "reload";
    }
    getSetting(name) {
      return this.headSnapshot.getMetaValue(`turbo-${name}`);
    }
  };
  var TimingMetric;
  (function(TimingMetric2) {
    TimingMetric2["visitStart"] = "visitStart";
    TimingMetric2["requestStart"] = "requestStart";
    TimingMetric2["requestEnd"] = "requestEnd";
    TimingMetric2["visitEnd"] = "visitEnd";
  })(TimingMetric || (TimingMetric = {}));
  var VisitState;
  (function(VisitState2) {
    VisitState2["initialized"] = "initialized";
    VisitState2["started"] = "started";
    VisitState2["canceled"] = "canceled";
    VisitState2["failed"] = "failed";
    VisitState2["completed"] = "completed";
  })(VisitState || (VisitState = {}));
  var defaultOptions = {
    action: "advance",
    historyChanged: false,
    visitCachedSnapshot: () => {
    },
    willRender: true,
    updateHistory: true,
    shouldCacheSnapshot: true,
    acceptsStreamResponse: false
  };
  var SystemStatusCode;
  (function(SystemStatusCode2) {
    SystemStatusCode2[SystemStatusCode2["networkFailure"] = 0] = "networkFailure";
    SystemStatusCode2[SystemStatusCode2["timeoutFailure"] = -1] = "timeoutFailure";
    SystemStatusCode2[SystemStatusCode2["contentTypeMismatch"] = -2] = "contentTypeMismatch";
  })(SystemStatusCode || (SystemStatusCode = {}));
  var Visit = class {
    constructor(delegate, location2, restorationIdentifier, options = {}) {
      this.identifier = uuid();
      this.timingMetrics = {};
      this.followedRedirect = false;
      this.historyChanged = false;
      this.scrolled = false;
      this.shouldCacheSnapshot = true;
      this.acceptsStreamResponse = false;
      this.snapshotCached = false;
      this.state = VisitState.initialized;
      this.delegate = delegate;
      this.location = location2;
      this.restorationIdentifier = restorationIdentifier || uuid();
      const { action, historyChanged, referrer, snapshot, snapshotHTML, response, visitCachedSnapshot, willRender, updateHistory, shouldCacheSnapshot, acceptsStreamResponse } = Object.assign(Object.assign({}, defaultOptions), options);
      this.action = action;
      this.historyChanged = historyChanged;
      this.referrer = referrer;
      this.snapshot = snapshot;
      this.snapshotHTML = snapshotHTML;
      this.response = response;
      this.isSamePage = this.delegate.locationWithActionIsSamePage(this.location, this.action);
      this.visitCachedSnapshot = visitCachedSnapshot;
      this.willRender = willRender;
      this.updateHistory = updateHistory;
      this.scrolled = !willRender;
      this.shouldCacheSnapshot = shouldCacheSnapshot;
      this.acceptsStreamResponse = acceptsStreamResponse;
    }
    get adapter() {
      return this.delegate.adapter;
    }
    get view() {
      return this.delegate.view;
    }
    get history() {
      return this.delegate.history;
    }
    get restorationData() {
      return this.history.getRestorationDataForIdentifier(this.restorationIdentifier);
    }
    get silent() {
      return this.isSamePage;
    }
    start() {
      if (this.state == VisitState.initialized) {
        this.recordTimingMetric(TimingMetric.visitStart);
        this.state = VisitState.started;
        this.adapter.visitStarted(this);
        this.delegate.visitStarted(this);
      }
    }
    cancel() {
      if (this.state == VisitState.started) {
        if (this.request) {
          this.request.cancel();
        }
        this.cancelRender();
        this.state = VisitState.canceled;
      }
    }
    complete() {
      if (this.state == VisitState.started) {
        this.recordTimingMetric(TimingMetric.visitEnd);
        this.state = VisitState.completed;
        this.followRedirect();
        if (!this.followedRedirect) {
          this.adapter.visitCompleted(this);
          this.delegate.visitCompleted(this);
        }
      }
    }
    fail() {
      if (this.state == VisitState.started) {
        this.state = VisitState.failed;
        this.adapter.visitFailed(this);
      }
    }
    changeHistory() {
      var _a;
      if (!this.historyChanged && this.updateHistory) {
        const actionForHistory = this.location.href === ((_a = this.referrer) === null || _a === void 0 ? void 0 : _a.href) ? "replace" : this.action;
        const method = getHistoryMethodForAction(actionForHistory);
        this.history.update(method, this.location, this.restorationIdentifier);
        this.historyChanged = true;
      }
    }
    issueRequest() {
      if (this.hasPreloadedResponse()) {
        this.simulateRequest();
      } else if (this.shouldIssueRequest() && !this.request) {
        this.request = new FetchRequest(this, FetchMethod.get, this.location);
        this.request.perform();
      }
    }
    simulateRequest() {
      if (this.response) {
        this.startRequest();
        this.recordResponse();
        this.finishRequest();
      }
    }
    startRequest() {
      this.recordTimingMetric(TimingMetric.requestStart);
      this.adapter.visitRequestStarted(this);
    }
    recordResponse(response = this.response) {
      this.response = response;
      if (response) {
        const { statusCode } = response;
        if (isSuccessful(statusCode)) {
          this.adapter.visitRequestCompleted(this);
        } else {
          this.adapter.visitRequestFailedWithStatusCode(this, statusCode);
        }
      }
    }
    finishRequest() {
      this.recordTimingMetric(TimingMetric.requestEnd);
      this.adapter.visitRequestFinished(this);
    }
    loadResponse() {
      if (this.response) {
        const { statusCode, responseHTML } = this.response;
        this.render(async () => {
          if (this.shouldCacheSnapshot)
            this.cacheSnapshot();
          if (this.view.renderPromise)
            await this.view.renderPromise;
          if (isSuccessful(statusCode) && responseHTML != null) {
            await this.view.renderPage(PageSnapshot.fromHTMLString(responseHTML), false, this.willRender, this);
            this.performScroll();
            this.adapter.visitRendered(this);
            this.complete();
          } else {
            await this.view.renderError(PageSnapshot.fromHTMLString(responseHTML), this);
            this.adapter.visitRendered(this);
            this.fail();
          }
        });
      }
    }
    getCachedSnapshot() {
      const snapshot = this.view.getCachedSnapshotForLocation(this.location) || this.getPreloadedSnapshot();
      if (snapshot && (!getAnchor(this.location) || snapshot.hasAnchor(getAnchor(this.location)))) {
        if (this.action == "restore" || snapshot.isPreviewable) {
          return snapshot;
        }
      }
    }
    getPreloadedSnapshot() {
      if (this.snapshotHTML) {
        return PageSnapshot.fromHTMLString(this.snapshotHTML);
      }
    }
    hasCachedSnapshot() {
      return this.getCachedSnapshot() != null;
    }
    loadCachedSnapshot() {
      const snapshot = this.getCachedSnapshot();
      if (snapshot) {
        const isPreview = this.shouldIssueRequest();
        this.render(async () => {
          this.cacheSnapshot();
          if (this.isSamePage) {
            this.adapter.visitRendered(this);
          } else {
            if (this.view.renderPromise)
              await this.view.renderPromise;
            await this.view.renderPage(snapshot, isPreview, this.willRender, this);
            this.performScroll();
            this.adapter.visitRendered(this);
            if (!isPreview) {
              this.complete();
            }
          }
        });
      }
    }
    followRedirect() {
      var _a;
      if (this.redirectedToLocation && !this.followedRedirect && ((_a = this.response) === null || _a === void 0 ? void 0 : _a.redirected)) {
        this.adapter.visitProposedToLocation(this.redirectedToLocation, {
          action: "replace",
          response: this.response,
          shouldCacheSnapshot: false,
          willRender: false
        });
        this.followedRedirect = true;
      }
    }
    goToSamePageAnchor() {
      if (this.isSamePage) {
        this.render(async () => {
          this.cacheSnapshot();
          this.performScroll();
          this.changeHistory();
          this.adapter.visitRendered(this);
        });
      }
    }
    prepareRequest(request) {
      if (this.acceptsStreamResponse) {
        request.acceptResponseType(StreamMessage.contentType);
      }
    }
    requestStarted() {
      this.startRequest();
    }
    requestPreventedHandlingResponse(_request, _response) {
    }
    async requestSucceededWithResponse(request, response) {
      const responseHTML = await response.responseHTML;
      const { redirected, statusCode } = response;
      if (responseHTML == void 0) {
        this.recordResponse({
          statusCode: SystemStatusCode.contentTypeMismatch,
          redirected
        });
      } else {
        this.redirectedToLocation = response.redirected ? response.location : void 0;
        this.recordResponse({ statusCode, responseHTML, redirected });
      }
    }
    async requestFailedWithResponse(request, response) {
      const responseHTML = await response.responseHTML;
      const { redirected, statusCode } = response;
      if (responseHTML == void 0) {
        this.recordResponse({
          statusCode: SystemStatusCode.contentTypeMismatch,
          redirected
        });
      } else {
        this.recordResponse({ statusCode, responseHTML, redirected });
      }
    }
    requestErrored(_request, _error) {
      this.recordResponse({
        statusCode: SystemStatusCode.networkFailure,
        redirected: false
      });
    }
    requestFinished() {
      this.finishRequest();
    }
    performScroll() {
      if (!this.scrolled && !this.view.forceReloaded) {
        if (this.action == "restore") {
          this.scrollToRestoredPosition() || this.scrollToAnchor() || this.view.scrollToTop();
        } else {
          this.scrollToAnchor() || this.view.scrollToTop();
        }
        if (this.isSamePage) {
          this.delegate.visitScrolledToSamePageLocation(this.view.lastRenderedLocation, this.location);
        }
        this.scrolled = true;
      }
    }
    scrollToRestoredPosition() {
      const { scrollPosition } = this.restorationData;
      if (scrollPosition) {
        this.view.scrollToPosition(scrollPosition);
        return true;
      }
    }
    scrollToAnchor() {
      const anchor = getAnchor(this.location);
      if (anchor != null) {
        this.view.scrollToAnchor(anchor);
        return true;
      }
    }
    recordTimingMetric(metric) {
      this.timingMetrics[metric] = (/* @__PURE__ */ new Date()).getTime();
    }
    getTimingMetrics() {
      return Object.assign({}, this.timingMetrics);
    }
    getHistoryMethodForAction(action) {
      switch (action) {
        case "replace":
          return history.replaceState;
        case "advance":
        case "restore":
          return history.pushState;
      }
    }
    hasPreloadedResponse() {
      return typeof this.response == "object";
    }
    shouldIssueRequest() {
      if (this.isSamePage) {
        return false;
      } else if (this.action == "restore") {
        return !this.hasCachedSnapshot();
      } else {
        return this.willRender;
      }
    }
    cacheSnapshot() {
      if (!this.snapshotCached) {
        this.view.cacheSnapshot(this.snapshot).then((snapshot) => snapshot && this.visitCachedSnapshot(snapshot));
        this.snapshotCached = true;
      }
    }
    async render(callback) {
      this.cancelRender();
      await new Promise((resolve) => {
        this.frame = requestAnimationFrame(() => resolve());
      });
      await callback();
      delete this.frame;
    }
    cancelRender() {
      if (this.frame) {
        cancelAnimationFrame(this.frame);
        delete this.frame;
      }
    }
  };
  function isSuccessful(statusCode) {
    return statusCode >= 200 && statusCode < 300;
  }
  var BrowserAdapter = class {
    constructor(session2) {
      this.progressBar = new ProgressBar();
      this.showProgressBar = () => {
        this.progressBar.show();
      };
      this.session = session2;
    }
    visitProposedToLocation(location2, options) {
      this.navigator.startVisit(location2, (options === null || options === void 0 ? void 0 : options.restorationIdentifier) || uuid(), options);
    }
    visitStarted(visit2) {
      this.location = visit2.location;
      visit2.loadCachedSnapshot();
      visit2.issueRequest();
      visit2.goToSamePageAnchor();
    }
    visitRequestStarted(visit2) {
      this.progressBar.setValue(0);
      if (visit2.hasCachedSnapshot() || visit2.action != "restore") {
        this.showVisitProgressBarAfterDelay();
      } else {
        this.showProgressBar();
      }
    }
    visitRequestCompleted(visit2) {
      visit2.loadResponse();
    }
    visitRequestFailedWithStatusCode(visit2, statusCode) {
      switch (statusCode) {
        case SystemStatusCode.networkFailure:
        case SystemStatusCode.timeoutFailure:
        case SystemStatusCode.contentTypeMismatch:
          return this.reload({
            reason: "request_failed",
            context: {
              statusCode
            }
          });
        default:
          return visit2.loadResponse();
      }
    }
    visitRequestFinished(_visit) {
      this.progressBar.setValue(1);
      this.hideVisitProgressBar();
    }
    visitCompleted(_visit) {
    }
    pageInvalidated(reason) {
      this.reload(reason);
    }
    visitFailed(_visit) {
    }
    visitRendered(_visit) {
    }
    formSubmissionStarted(_formSubmission) {
      this.progressBar.setValue(0);
      this.showFormProgressBarAfterDelay();
    }
    formSubmissionFinished(_formSubmission) {
      this.progressBar.setValue(1);
      this.hideFormProgressBar();
    }
    showVisitProgressBarAfterDelay() {
      this.visitProgressBarTimeout = window.setTimeout(this.showProgressBar, this.session.progressBarDelay);
    }
    hideVisitProgressBar() {
      this.progressBar.hide();
      if (this.visitProgressBarTimeout != null) {
        window.clearTimeout(this.visitProgressBarTimeout);
        delete this.visitProgressBarTimeout;
      }
    }
    showFormProgressBarAfterDelay() {
      if (this.formProgressBarTimeout == null) {
        this.formProgressBarTimeout = window.setTimeout(this.showProgressBar, this.session.progressBarDelay);
      }
    }
    hideFormProgressBar() {
      this.progressBar.hide();
      if (this.formProgressBarTimeout != null) {
        window.clearTimeout(this.formProgressBarTimeout);
        delete this.formProgressBarTimeout;
      }
    }
    reload(reason) {
      var _a;
      dispatch("turbo:reload", { detail: reason });
      window.location.href = ((_a = this.location) === null || _a === void 0 ? void 0 : _a.toString()) || window.location.href;
    }
    get navigator() {
      return this.session.navigator;
    }
  };
  var CacheObserver = class {
    constructor() {
      this.selector = "[data-turbo-temporary]";
      this.deprecatedSelector = "[data-turbo-cache=false]";
      this.started = false;
      this.removeTemporaryElements = ((_event) => {
        for (const element of this.temporaryElements) {
          element.remove();
        }
      });
    }
    start() {
      if (!this.started) {
        this.started = true;
        addEventListener("turbo:before-cache", this.removeTemporaryElements, false);
      }
    }
    stop() {
      if (this.started) {
        this.started = false;
        removeEventListener("turbo:before-cache", this.removeTemporaryElements, false);
      }
    }
    get temporaryElements() {
      return [...document.querySelectorAll(this.selector), ...this.temporaryElementsWithDeprecation];
    }
    get temporaryElementsWithDeprecation() {
      const elements = document.querySelectorAll(this.deprecatedSelector);
      if (elements.length) {
        console.warn(`The ${this.deprecatedSelector} selector is deprecated and will be removed in a future version. Use ${this.selector} instead.`);
      }
      return [...elements];
    }
  };
  var FrameRedirector = class {
    constructor(session2, element) {
      this.session = session2;
      this.element = element;
      this.linkInterceptor = new LinkInterceptor(this, element);
      this.formSubmitObserver = new FormSubmitObserver(this, element);
    }
    start() {
      this.linkInterceptor.start();
      this.formSubmitObserver.start();
    }
    stop() {
      this.linkInterceptor.stop();
      this.formSubmitObserver.stop();
    }
    shouldInterceptLinkClick(element, _location, _event) {
      return this.shouldRedirect(element);
    }
    linkClickIntercepted(element, url, event) {
      const frame = this.findFrameElement(element);
      if (frame) {
        frame.delegate.linkClickIntercepted(element, url, event);
      }
    }
    willSubmitForm(element, submitter) {
      return element.closest("turbo-frame") == null && this.shouldSubmit(element, submitter) && this.shouldRedirect(element, submitter);
    }
    formSubmitted(element, submitter) {
      const frame = this.findFrameElement(element, submitter);
      if (frame) {
        frame.delegate.formSubmitted(element, submitter);
      }
    }
    shouldSubmit(form, submitter) {
      var _a;
      const action = getAction(form, submitter);
      const meta = this.element.ownerDocument.querySelector(`meta[name="turbo-root"]`);
      const rootLocation = expandURL((_a = meta === null || meta === void 0 ? void 0 : meta.content) !== null && _a !== void 0 ? _a : "/");
      return this.shouldRedirect(form, submitter) && locationIsVisitable(action, rootLocation);
    }
    shouldRedirect(element, submitter) {
      const isNavigatable = element instanceof HTMLFormElement ? this.session.submissionIsNavigatable(element, submitter) : this.session.elementIsNavigatable(element);
      if (isNavigatable) {
        const frame = this.findFrameElement(element, submitter);
        return frame ? frame != element.closest("turbo-frame") : false;
      } else {
        return false;
      }
    }
    findFrameElement(element, submitter) {
      const id = (submitter === null || submitter === void 0 ? void 0 : submitter.getAttribute("data-turbo-frame")) || element.getAttribute("data-turbo-frame");
      if (id && id != "_top") {
        const frame = this.element.querySelector(`#${id}:not([disabled])`);
        if (frame instanceof FrameElement) {
          return frame;
        }
      }
    }
  };
  var History = class {
    constructor(delegate) {
      this.restorationIdentifier = uuid();
      this.restorationData = {};
      this.started = false;
      this.pageLoaded = false;
      this.onPopState = (event) => {
        if (this.shouldHandlePopState()) {
          const { turbo } = event.state || {};
          if (turbo) {
            this.location = new URL(window.location.href);
            const { restorationIdentifier } = turbo;
            this.restorationIdentifier = restorationIdentifier;
            this.delegate.historyPoppedToLocationWithRestorationIdentifier(this.location, restorationIdentifier);
          }
        }
      };
      this.onPageLoad = async (_event) => {
        await nextMicrotask();
        this.pageLoaded = true;
      };
      this.delegate = delegate;
    }
    start() {
      if (!this.started) {
        addEventListener("popstate", this.onPopState, false);
        addEventListener("load", this.onPageLoad, false);
        this.started = true;
        this.replace(new URL(window.location.href));
      }
    }
    stop() {
      if (this.started) {
        removeEventListener("popstate", this.onPopState, false);
        removeEventListener("load", this.onPageLoad, false);
        this.started = false;
      }
    }
    push(location2, restorationIdentifier) {
      this.update(history.pushState, location2, restorationIdentifier);
    }
    replace(location2, restorationIdentifier) {
      this.update(history.replaceState, location2, restorationIdentifier);
    }
    update(method, location2, restorationIdentifier = uuid()) {
      const state = { turbo: { restorationIdentifier } };
      method.call(history, state, "", location2.href);
      this.location = location2;
      this.restorationIdentifier = restorationIdentifier;
    }
    getRestorationDataForIdentifier(restorationIdentifier) {
      return this.restorationData[restorationIdentifier] || {};
    }
    updateRestorationData(additionalData) {
      const { restorationIdentifier } = this;
      const restorationData = this.restorationData[restorationIdentifier];
      this.restorationData[restorationIdentifier] = Object.assign(Object.assign({}, restorationData), additionalData);
    }
    assumeControlOfScrollRestoration() {
      var _a;
      if (!this.previousScrollRestoration) {
        this.previousScrollRestoration = (_a = history.scrollRestoration) !== null && _a !== void 0 ? _a : "auto";
        history.scrollRestoration = "manual";
      }
    }
    relinquishControlOfScrollRestoration() {
      if (this.previousScrollRestoration) {
        history.scrollRestoration = this.previousScrollRestoration;
        delete this.previousScrollRestoration;
      }
    }
    shouldHandlePopState() {
      return this.pageIsLoaded();
    }
    pageIsLoaded() {
      return this.pageLoaded || document.readyState == "complete";
    }
  };
  var Navigator = class {
    constructor(delegate) {
      this.delegate = delegate;
    }
    proposeVisit(location2, options = {}) {
      if (this.delegate.allowsVisitingLocationWithAction(location2, options.action)) {
        if (locationIsVisitable(location2, this.view.snapshot.rootLocation)) {
          this.delegate.visitProposedToLocation(location2, options);
        } else {
          window.location.href = location2.toString();
        }
      }
    }
    startVisit(locatable, restorationIdentifier, options = {}) {
      this.stop();
      this.currentVisit = new Visit(this, expandURL(locatable), restorationIdentifier, Object.assign({ referrer: this.location }, options));
      this.currentVisit.start();
    }
    submitForm(form, submitter) {
      this.stop();
      this.formSubmission = new FormSubmission(this, form, submitter, true);
      this.formSubmission.start();
    }
    stop() {
      if (this.formSubmission) {
        this.formSubmission.stop();
        delete this.formSubmission;
      }
      if (this.currentVisit) {
        this.currentVisit.cancel();
        delete this.currentVisit;
      }
    }
    get adapter() {
      return this.delegate.adapter;
    }
    get view() {
      return this.delegate.view;
    }
    get history() {
      return this.delegate.history;
    }
    formSubmissionStarted(formSubmission) {
      if (typeof this.adapter.formSubmissionStarted === "function") {
        this.adapter.formSubmissionStarted(formSubmission);
      }
    }
    async formSubmissionSucceededWithResponse(formSubmission, fetchResponse) {
      if (formSubmission == this.formSubmission) {
        const responseHTML = await fetchResponse.responseHTML;
        if (responseHTML) {
          const shouldCacheSnapshot = formSubmission.isSafe;
          if (!shouldCacheSnapshot) {
            this.view.clearSnapshotCache();
          }
          const { statusCode, redirected } = fetchResponse;
          const action = this.getActionForFormSubmission(formSubmission);
          const visitOptions = {
            action,
            shouldCacheSnapshot,
            response: { statusCode, responseHTML, redirected }
          };
          this.proposeVisit(fetchResponse.location, visitOptions);
        }
      }
    }
    async formSubmissionFailedWithResponse(formSubmission, fetchResponse) {
      const responseHTML = await fetchResponse.responseHTML;
      if (responseHTML) {
        const snapshot = PageSnapshot.fromHTMLString(responseHTML);
        if (fetchResponse.serverError) {
          await this.view.renderError(snapshot, this.currentVisit);
        } else {
          await this.view.renderPage(snapshot, false, true, this.currentVisit);
        }
        this.view.scrollToTop();
        this.view.clearSnapshotCache();
      }
    }
    formSubmissionErrored(formSubmission, error2) {
      console.error(error2);
    }
    formSubmissionFinished(formSubmission) {
      if (typeof this.adapter.formSubmissionFinished === "function") {
        this.adapter.formSubmissionFinished(formSubmission);
      }
    }
    visitStarted(visit2) {
      this.delegate.visitStarted(visit2);
    }
    visitCompleted(visit2) {
      this.delegate.visitCompleted(visit2);
    }
    locationWithActionIsSamePage(location2, action) {
      const anchor = getAnchor(location2);
      const currentAnchor = getAnchor(this.view.lastRenderedLocation);
      const isRestorationToTop = action === "restore" && typeof anchor === "undefined";
      return action !== "replace" && getRequestURL(location2) === getRequestURL(this.view.lastRenderedLocation) && (isRestorationToTop || anchor != null && anchor !== currentAnchor);
    }
    visitScrolledToSamePageLocation(oldURL, newURL) {
      this.delegate.visitScrolledToSamePageLocation(oldURL, newURL);
    }
    get location() {
      return this.history.location;
    }
    get restorationIdentifier() {
      return this.history.restorationIdentifier;
    }
    getActionForFormSubmission({ submitter, formElement }) {
      return getVisitAction(submitter, formElement) || "advance";
    }
  };
  var PageStage;
  (function(PageStage2) {
    PageStage2[PageStage2["initial"] = 0] = "initial";
    PageStage2[PageStage2["loading"] = 1] = "loading";
    PageStage2[PageStage2["interactive"] = 2] = "interactive";
    PageStage2[PageStage2["complete"] = 3] = "complete";
  })(PageStage || (PageStage = {}));
  var PageObserver = class {
    constructor(delegate) {
      this.stage = PageStage.initial;
      this.started = false;
      this.interpretReadyState = () => {
        const { readyState } = this;
        if (readyState == "interactive") {
          this.pageIsInteractive();
        } else if (readyState == "complete") {
          this.pageIsComplete();
        }
      };
      this.pageWillUnload = () => {
        this.delegate.pageWillUnload();
      };
      this.delegate = delegate;
    }
    start() {
      if (!this.started) {
        if (this.stage == PageStage.initial) {
          this.stage = PageStage.loading;
        }
        document.addEventListener("readystatechange", this.interpretReadyState, false);
        addEventListener("pagehide", this.pageWillUnload, false);
        this.started = true;
      }
    }
    stop() {
      if (this.started) {
        document.removeEventListener("readystatechange", this.interpretReadyState, false);
        removeEventListener("pagehide", this.pageWillUnload, false);
        this.started = false;
      }
    }
    pageIsInteractive() {
      if (this.stage == PageStage.loading) {
        this.stage = PageStage.interactive;
        this.delegate.pageBecameInteractive();
      }
    }
    pageIsComplete() {
      this.pageIsInteractive();
      if (this.stage == PageStage.interactive) {
        this.stage = PageStage.complete;
        this.delegate.pageLoaded();
      }
    }
    get readyState() {
      return document.readyState;
    }
  };
  var ScrollObserver = class {
    constructor(delegate) {
      this.started = false;
      this.onScroll = () => {
        this.updatePosition({ x: window.pageXOffset, y: window.pageYOffset });
      };
      this.delegate = delegate;
    }
    start() {
      if (!this.started) {
        addEventListener("scroll", this.onScroll, false);
        this.onScroll();
        this.started = true;
      }
    }
    stop() {
      if (this.started) {
        removeEventListener("scroll", this.onScroll, false);
        this.started = false;
      }
    }
    updatePosition(position) {
      this.delegate.scrollPositionChanged(position);
    }
  };
  var StreamMessageRenderer = class {
    render({ fragment }) {
      Bardo.preservingPermanentElements(this, getPermanentElementMapForFragment(fragment), () => document.documentElement.appendChild(fragment));
    }
    enteringBardo(currentPermanentElement, newPermanentElement) {
      newPermanentElement.replaceWith(currentPermanentElement.cloneNode(true));
    }
    leavingBardo() {
    }
  };
  function getPermanentElementMapForFragment(fragment) {
    const permanentElementsInDocument = queryPermanentElementsAll(document.documentElement);
    const permanentElementMap = {};
    for (const permanentElementInDocument of permanentElementsInDocument) {
      const { id } = permanentElementInDocument;
      for (const streamElement of fragment.querySelectorAll("turbo-stream")) {
        const elementInStream = getPermanentElementById(streamElement.templateElement.content, id);
        if (elementInStream) {
          permanentElementMap[id] = [permanentElementInDocument, elementInStream];
        }
      }
    }
    return permanentElementMap;
  }
  var StreamObserver = class {
    constructor(delegate) {
      this.sources = /* @__PURE__ */ new Set();
      this.started = false;
      this.inspectFetchResponse = ((event) => {
        const response = fetchResponseFromEvent(event);
        if (response && fetchResponseIsStream(response)) {
          event.preventDefault();
          this.receiveMessageResponse(response);
        }
      });
      this.receiveMessageEvent = (event) => {
        if (this.started && typeof event.data == "string") {
          this.receiveMessageHTML(event.data);
        }
      };
      this.delegate = delegate;
    }
    start() {
      if (!this.started) {
        this.started = true;
        addEventListener("turbo:before-fetch-response", this.inspectFetchResponse, false);
      }
    }
    stop() {
      if (this.started) {
        this.started = false;
        removeEventListener("turbo:before-fetch-response", this.inspectFetchResponse, false);
      }
    }
    connectStreamSource(source) {
      if (!this.streamSourceIsConnected(source)) {
        this.sources.add(source);
        source.addEventListener("message", this.receiveMessageEvent, false);
      }
    }
    disconnectStreamSource(source) {
      if (this.streamSourceIsConnected(source)) {
        this.sources.delete(source);
        source.removeEventListener("message", this.receiveMessageEvent, false);
      }
    }
    streamSourceIsConnected(source) {
      return this.sources.has(source);
    }
    async receiveMessageResponse(response) {
      const html = await response.responseHTML;
      if (html) {
        this.receiveMessageHTML(html);
      }
    }
    receiveMessageHTML(html) {
      this.delegate.receivedMessageFromStream(StreamMessage.wrap(html));
    }
  };
  function fetchResponseFromEvent(event) {
    var _a;
    const fetchResponse = (_a = event.detail) === null || _a === void 0 ? void 0 : _a.fetchResponse;
    if (fetchResponse instanceof FetchResponse) {
      return fetchResponse;
    }
  }
  function fetchResponseIsStream(response) {
    var _a;
    const contentType = (_a = response.contentType) !== null && _a !== void 0 ? _a : "";
    return contentType.startsWith(StreamMessage.contentType);
  }
  var ErrorRenderer = class extends Renderer {
    static renderElement(currentElement, newElement) {
      const { documentElement, body } = document;
      documentElement.replaceChild(newElement, body);
    }
    async render() {
      this.replaceHeadAndBody();
      this.activateScriptElements();
    }
    replaceHeadAndBody() {
      const { documentElement, head } = document;
      documentElement.replaceChild(this.newHead, head);
      this.renderElement(this.currentElement, this.newElement);
    }
    activateScriptElements() {
      for (const replaceableElement of this.scriptElements) {
        const parentNode = replaceableElement.parentNode;
        if (parentNode) {
          const element = activateScriptElement(replaceableElement);
          parentNode.replaceChild(element, replaceableElement);
        }
      }
    }
    get newHead() {
      return this.newSnapshot.headSnapshot.element;
    }
    get scriptElements() {
      return document.documentElement.querySelectorAll("script");
    }
  };
  var PageRenderer = class extends Renderer {
    static renderElement(currentElement, newElement) {
      if (document.body && newElement instanceof HTMLBodyElement) {
        document.body.replaceWith(newElement);
      } else {
        document.documentElement.appendChild(newElement);
      }
    }
    get shouldRender() {
      return this.newSnapshot.isVisitable && this.trackedElementsAreIdentical;
    }
    get reloadReason() {
      if (!this.newSnapshot.isVisitable) {
        return {
          reason: "turbo_visit_control_is_reload"
        };
      }
      if (!this.trackedElementsAreIdentical) {
        return {
          reason: "tracked_element_mismatch"
        };
      }
    }
    async prepareToRender() {
      await this.mergeHead();
    }
    async render() {
      if (this.willRender) {
        await this.replaceBody();
      }
    }
    finishRendering() {
      super.finishRendering();
      if (!this.isPreview) {
        this.focusFirstAutofocusableElement();
      }
    }
    get currentHeadSnapshot() {
      return this.currentSnapshot.headSnapshot;
    }
    get newHeadSnapshot() {
      return this.newSnapshot.headSnapshot;
    }
    get newElement() {
      return this.newSnapshot.element;
    }
    async mergeHead() {
      const mergedHeadElements = this.mergeProvisionalElements();
      const newStylesheetElements = this.copyNewHeadStylesheetElements();
      this.copyNewHeadScriptElements();
      await mergedHeadElements;
      await newStylesheetElements;
    }
    async replaceBody() {
      await this.preservingPermanentElements(async () => {
        this.activateNewBody();
        await this.assignNewBody();
      });
    }
    get trackedElementsAreIdentical() {
      return this.currentHeadSnapshot.trackedElementSignature == this.newHeadSnapshot.trackedElementSignature;
    }
    async copyNewHeadStylesheetElements() {
      const loadingElements = [];
      for (const element of this.newHeadStylesheetElements) {
        loadingElements.push(waitForLoad(element));
        document.head.appendChild(element);
      }
      await Promise.all(loadingElements);
    }
    copyNewHeadScriptElements() {
      for (const element of this.newHeadScriptElements) {
        document.head.appendChild(activateScriptElement(element));
      }
    }
    async mergeProvisionalElements() {
      const newHeadElements = [...this.newHeadProvisionalElements];
      for (const element of this.currentHeadProvisionalElements) {
        if (!this.isCurrentElementInElementList(element, newHeadElements)) {
          document.head.removeChild(element);
        }
      }
      for (const element of newHeadElements) {
        document.head.appendChild(element);
      }
    }
    isCurrentElementInElementList(element, elementList) {
      for (const [index, newElement] of elementList.entries()) {
        if (element.tagName == "TITLE") {
          if (newElement.tagName != "TITLE") {
            continue;
          }
          if (element.innerHTML == newElement.innerHTML) {
            elementList.splice(index, 1);
            return true;
          }
        }
        if (newElement.isEqualNode(element)) {
          elementList.splice(index, 1);
          return true;
        }
      }
      return false;
    }
    removeCurrentHeadProvisionalElements() {
      for (const element of this.currentHeadProvisionalElements) {
        document.head.removeChild(element);
      }
    }
    copyNewHeadProvisionalElements() {
      for (const element of this.newHeadProvisionalElements) {
        document.head.appendChild(element);
      }
    }
    activateNewBody() {
      document.adoptNode(this.newElement);
      this.activateNewBodyScriptElements();
    }
    activateNewBodyScriptElements() {
      for (const inertScriptElement of this.newBodyScriptElements) {
        const activatedScriptElement = activateScriptElement(inertScriptElement);
        inertScriptElement.replaceWith(activatedScriptElement);
      }
    }
    async assignNewBody() {
      await this.renderElement(this.currentElement, this.newElement);
    }
    get newHeadStylesheetElements() {
      return this.newHeadSnapshot.getStylesheetElementsNotInSnapshot(this.currentHeadSnapshot);
    }
    get newHeadScriptElements() {
      return this.newHeadSnapshot.getScriptElementsNotInSnapshot(this.currentHeadSnapshot);
    }
    get currentHeadProvisionalElements() {
      return this.currentHeadSnapshot.provisionalElements;
    }
    get newHeadProvisionalElements() {
      return this.newHeadSnapshot.provisionalElements;
    }
    get newBodyScriptElements() {
      return this.newElement.querySelectorAll("script");
    }
  };
  var SnapshotCache = class {
    constructor(size) {
      this.keys = [];
      this.snapshots = {};
      this.size = size;
    }
    has(location2) {
      return toCacheKey(location2) in this.snapshots;
    }
    get(location2) {
      if (this.has(location2)) {
        const snapshot = this.read(location2);
        this.touch(location2);
        return snapshot;
      }
    }
    put(location2, snapshot) {
      this.write(location2, snapshot);
      this.touch(location2);
      return snapshot;
    }
    clear() {
      this.snapshots = {};
    }
    read(location2) {
      return this.snapshots[toCacheKey(location2)];
    }
    write(location2, snapshot) {
      this.snapshots[toCacheKey(location2)] = snapshot;
    }
    touch(location2) {
      const key = toCacheKey(location2);
      const index = this.keys.indexOf(key);
      if (index > -1)
        this.keys.splice(index, 1);
      this.keys.unshift(key);
      this.trim();
    }
    trim() {
      for (const key of this.keys.splice(this.size)) {
        delete this.snapshots[key];
      }
    }
  };
  var PageView = class extends View {
    constructor() {
      super(...arguments);
      this.snapshotCache = new SnapshotCache(10);
      this.lastRenderedLocation = new URL(location.href);
      this.forceReloaded = false;
    }
    renderPage(snapshot, isPreview = false, willRender = true, visit2) {
      const renderer = new PageRenderer(this.snapshot, snapshot, PageRenderer.renderElement, isPreview, willRender);
      if (!renderer.shouldRender) {
        this.forceReloaded = true;
      } else {
        visit2 === null || visit2 === void 0 ? void 0 : visit2.changeHistory();
      }
      return this.render(renderer);
    }
    renderError(snapshot, visit2) {
      visit2 === null || visit2 === void 0 ? void 0 : visit2.changeHistory();
      const renderer = new ErrorRenderer(this.snapshot, snapshot, ErrorRenderer.renderElement, false);
      return this.render(renderer);
    }
    clearSnapshotCache() {
      this.snapshotCache.clear();
    }
    async cacheSnapshot(snapshot = this.snapshot) {
      if (snapshot.isCacheable) {
        this.delegate.viewWillCacheSnapshot();
        const { lastRenderedLocation: location2 } = this;
        await nextEventLoopTick();
        const cachedSnapshot = snapshot.clone();
        this.snapshotCache.put(location2, cachedSnapshot);
        return cachedSnapshot;
      }
    }
    getCachedSnapshotForLocation(location2) {
      return this.snapshotCache.get(location2);
    }
    get snapshot() {
      return PageSnapshot.fromElement(this.element);
    }
  };
  var Preloader = class {
    constructor(delegate) {
      this.selector = "a[data-turbo-preload]";
      this.delegate = delegate;
    }
    get snapshotCache() {
      return this.delegate.navigator.view.snapshotCache;
    }
    start() {
      if (document.readyState === "loading") {
        return document.addEventListener("DOMContentLoaded", () => {
          this.preloadOnLoadLinksForView(document.body);
        });
      } else {
        this.preloadOnLoadLinksForView(document.body);
      }
    }
    preloadOnLoadLinksForView(element) {
      for (const link of element.querySelectorAll(this.selector)) {
        this.preloadURL(link);
      }
    }
    async preloadURL(link) {
      const location2 = new URL(link.href);
      if (this.snapshotCache.has(location2)) {
        return;
      }
      try {
        const response = await fetch(location2.toString(), { headers: { "VND.PREFETCH": "true", Accept: "text/html" } });
        const responseText = await response.text();
        const snapshot = PageSnapshot.fromHTMLString(responseText);
        this.snapshotCache.put(location2, snapshot);
      } catch (_) {
      }
    }
  };
  var Session = class {
    constructor() {
      this.navigator = new Navigator(this);
      this.history = new History(this);
      this.preloader = new Preloader(this);
      this.view = new PageView(this, document.documentElement);
      this.adapter = new BrowserAdapter(this);
      this.pageObserver = new PageObserver(this);
      this.cacheObserver = new CacheObserver();
      this.linkClickObserver = new LinkClickObserver(this, window);
      this.formSubmitObserver = new FormSubmitObserver(this, document);
      this.scrollObserver = new ScrollObserver(this);
      this.streamObserver = new StreamObserver(this);
      this.formLinkClickObserver = new FormLinkClickObserver(this, document.documentElement);
      this.frameRedirector = new FrameRedirector(this, document.documentElement);
      this.streamMessageRenderer = new StreamMessageRenderer();
      this.drive = true;
      this.enabled = true;
      this.progressBarDelay = 500;
      this.started = false;
      this.formMode = "on";
    }
    start() {
      if (!this.started) {
        this.pageObserver.start();
        this.cacheObserver.start();
        this.formLinkClickObserver.start();
        this.linkClickObserver.start();
        this.formSubmitObserver.start();
        this.scrollObserver.start();
        this.streamObserver.start();
        this.frameRedirector.start();
        this.history.start();
        this.preloader.start();
        this.started = true;
        this.enabled = true;
      }
    }
    disable() {
      this.enabled = false;
    }
    stop() {
      if (this.started) {
        this.pageObserver.stop();
        this.cacheObserver.stop();
        this.formLinkClickObserver.stop();
        this.linkClickObserver.stop();
        this.formSubmitObserver.stop();
        this.scrollObserver.stop();
        this.streamObserver.stop();
        this.frameRedirector.stop();
        this.history.stop();
        this.started = false;
      }
    }
    registerAdapter(adapter) {
      this.adapter = adapter;
    }
    visit(location2, options = {}) {
      const frameElement = options.frame ? document.getElementById(options.frame) : null;
      if (frameElement instanceof FrameElement) {
        frameElement.src = location2.toString();
        frameElement.loaded;
      } else {
        this.navigator.proposeVisit(expandURL(location2), options);
      }
    }
    connectStreamSource(source) {
      this.streamObserver.connectStreamSource(source);
    }
    disconnectStreamSource(source) {
      this.streamObserver.disconnectStreamSource(source);
    }
    renderStreamMessage(message) {
      this.streamMessageRenderer.render(StreamMessage.wrap(message));
    }
    clearCache() {
      this.view.clearSnapshotCache();
    }
    setProgressBarDelay(delay) {
      this.progressBarDelay = delay;
    }
    setFormMode(mode) {
      this.formMode = mode;
    }
    get location() {
      return this.history.location;
    }
    get restorationIdentifier() {
      return this.history.restorationIdentifier;
    }
    historyPoppedToLocationWithRestorationIdentifier(location2, restorationIdentifier) {
      if (this.enabled) {
        this.navigator.startVisit(location2, restorationIdentifier, {
          action: "restore",
          historyChanged: true
        });
      } else {
        this.adapter.pageInvalidated({
          reason: "turbo_disabled"
        });
      }
    }
    scrollPositionChanged(position) {
      this.history.updateRestorationData({ scrollPosition: position });
    }
    willSubmitFormLinkToLocation(link, location2) {
      return this.elementIsNavigatable(link) && locationIsVisitable(location2, this.snapshot.rootLocation);
    }
    submittedFormLinkToLocation() {
    }
    willFollowLinkToLocation(link, location2, event) {
      return this.elementIsNavigatable(link) && locationIsVisitable(location2, this.snapshot.rootLocation) && this.applicationAllowsFollowingLinkToLocation(link, location2, event);
    }
    followedLinkToLocation(link, location2) {
      const action = this.getActionForLink(link);
      const acceptsStreamResponse = link.hasAttribute("data-turbo-stream");
      this.visit(location2.href, { action, acceptsStreamResponse });
    }
    allowsVisitingLocationWithAction(location2, action) {
      return this.locationWithActionIsSamePage(location2, action) || this.applicationAllowsVisitingLocation(location2);
    }
    visitProposedToLocation(location2, options) {
      extendURLWithDeprecatedProperties(location2);
      this.adapter.visitProposedToLocation(location2, options);
    }
    visitStarted(visit2) {
      if (!visit2.acceptsStreamResponse) {
        markAsBusy(document.documentElement);
      }
      extendURLWithDeprecatedProperties(visit2.location);
      if (!visit2.silent) {
        this.notifyApplicationAfterVisitingLocation(visit2.location, visit2.action);
      }
    }
    visitCompleted(visit2) {
      clearBusyState(document.documentElement);
      this.notifyApplicationAfterPageLoad(visit2.getTimingMetrics());
    }
    locationWithActionIsSamePage(location2, action) {
      return this.navigator.locationWithActionIsSamePage(location2, action);
    }
    visitScrolledToSamePageLocation(oldURL, newURL) {
      this.notifyApplicationAfterVisitingSamePageLocation(oldURL, newURL);
    }
    willSubmitForm(form, submitter) {
      const action = getAction(form, submitter);
      return this.submissionIsNavigatable(form, submitter) && locationIsVisitable(expandURL(action), this.snapshot.rootLocation);
    }
    formSubmitted(form, submitter) {
      this.navigator.submitForm(form, submitter);
    }
    pageBecameInteractive() {
      this.view.lastRenderedLocation = this.location;
      this.notifyApplicationAfterPageLoad();
    }
    pageLoaded() {
      this.history.assumeControlOfScrollRestoration();
    }
    pageWillUnload() {
      this.history.relinquishControlOfScrollRestoration();
    }
    receivedMessageFromStream(message) {
      this.renderStreamMessage(message);
    }
    viewWillCacheSnapshot() {
      var _a;
      if (!((_a = this.navigator.currentVisit) === null || _a === void 0 ? void 0 : _a.silent)) {
        this.notifyApplicationBeforeCachingSnapshot();
      }
    }
    allowsImmediateRender({ element }, options) {
      const event = this.notifyApplicationBeforeRender(element, options);
      const { defaultPrevented, detail: { render } } = event;
      if (this.view.renderer && render) {
        this.view.renderer.renderElement = render;
      }
      return !defaultPrevented;
    }
    viewRenderedSnapshot(_snapshot, _isPreview) {
      this.view.lastRenderedLocation = this.history.location;
      this.notifyApplicationAfterRender();
    }
    preloadOnLoadLinksForView(element) {
      this.preloader.preloadOnLoadLinksForView(element);
    }
    viewInvalidated(reason) {
      this.adapter.pageInvalidated(reason);
    }
    frameLoaded(frame) {
      this.notifyApplicationAfterFrameLoad(frame);
    }
    frameRendered(fetchResponse, frame) {
      this.notifyApplicationAfterFrameRender(fetchResponse, frame);
    }
    applicationAllowsFollowingLinkToLocation(link, location2, ev) {
      const event = this.notifyApplicationAfterClickingLinkToLocation(link, location2, ev);
      return !event.defaultPrevented;
    }
    applicationAllowsVisitingLocation(location2) {
      const event = this.notifyApplicationBeforeVisitingLocation(location2);
      return !event.defaultPrevented;
    }
    notifyApplicationAfterClickingLinkToLocation(link, location2, event) {
      return dispatch("turbo:click", {
        target: link,
        detail: { url: location2.href, originalEvent: event },
        cancelable: true
      });
    }
    notifyApplicationBeforeVisitingLocation(location2) {
      return dispatch("turbo:before-visit", {
        detail: { url: location2.href },
        cancelable: true
      });
    }
    notifyApplicationAfterVisitingLocation(location2, action) {
      return dispatch("turbo:visit", { detail: { url: location2.href, action } });
    }
    notifyApplicationBeforeCachingSnapshot() {
      return dispatch("turbo:before-cache");
    }
    notifyApplicationBeforeRender(newBody, options) {
      return dispatch("turbo:before-render", {
        detail: Object.assign({ newBody }, options),
        cancelable: true
      });
    }
    notifyApplicationAfterRender() {
      return dispatch("turbo:render");
    }
    notifyApplicationAfterPageLoad(timing = {}) {
      return dispatch("turbo:load", {
        detail: { url: this.location.href, timing }
      });
    }
    notifyApplicationAfterVisitingSamePageLocation(oldURL, newURL) {
      dispatchEvent(new HashChangeEvent("hashchange", {
        oldURL: oldURL.toString(),
        newURL: newURL.toString()
      }));
    }
    notifyApplicationAfterFrameLoad(frame) {
      return dispatch("turbo:frame-load", { target: frame });
    }
    notifyApplicationAfterFrameRender(fetchResponse, frame) {
      return dispatch("turbo:frame-render", {
        detail: { fetchResponse },
        target: frame,
        cancelable: true
      });
    }
    submissionIsNavigatable(form, submitter) {
      if (this.formMode == "off") {
        return false;
      } else {
        const submitterIsNavigatable = submitter ? this.elementIsNavigatable(submitter) : true;
        if (this.formMode == "optin") {
          return submitterIsNavigatable && form.closest('[data-turbo="true"]') != null;
        } else {
          return submitterIsNavigatable && this.elementIsNavigatable(form);
        }
      }
    }
    elementIsNavigatable(element) {
      const container = findClosestRecursively(element, "[data-turbo]");
      const withinFrame = findClosestRecursively(element, "turbo-frame");
      if (this.drive || withinFrame) {
        if (container) {
          return container.getAttribute("data-turbo") != "false";
        } else {
          return true;
        }
      } else {
        if (container) {
          return container.getAttribute("data-turbo") == "true";
        } else {
          return false;
        }
      }
    }
    getActionForLink(link) {
      return getVisitAction(link) || "advance";
    }
    get snapshot() {
      return this.view.snapshot;
    }
  };
  function extendURLWithDeprecatedProperties(url) {
    Object.defineProperties(url, deprecatedLocationPropertyDescriptors);
  }
  var deprecatedLocationPropertyDescriptors = {
    absoluteURL: {
      get() {
        return this.toString();
      }
    }
  };
  var Cache = class {
    constructor(session2) {
      this.session = session2;
    }
    clear() {
      this.session.clearCache();
    }
    resetCacheControl() {
      this.setCacheControl("");
    }
    exemptPageFromCache() {
      this.setCacheControl("no-cache");
    }
    exemptPageFromPreview() {
      this.setCacheControl("no-preview");
    }
    setCacheControl(value) {
      setMetaContent("turbo-cache-control", value);
    }
  };
  var StreamActions = {
    after() {
      this.targetElements.forEach((e) => {
        var _a;
        return (_a = e.parentElement) === null || _a === void 0 ? void 0 : _a.insertBefore(this.templateContent, e.nextSibling);
      });
    },
    append() {
      this.removeDuplicateTargetChildren();
      this.targetElements.forEach((e) => e.append(this.templateContent));
    },
    before() {
      this.targetElements.forEach((e) => {
        var _a;
        return (_a = e.parentElement) === null || _a === void 0 ? void 0 : _a.insertBefore(this.templateContent, e);
      });
    },
    prepend() {
      this.removeDuplicateTargetChildren();
      this.targetElements.forEach((e) => e.prepend(this.templateContent));
    },
    remove() {
      this.targetElements.forEach((e) => e.remove());
    },
    replace() {
      this.targetElements.forEach((e) => e.replaceWith(this.templateContent));
    },
    update() {
      this.targetElements.forEach((targetElement) => {
        targetElement.innerHTML = "";
        targetElement.append(this.templateContent);
      });
    }
  };
  var session = new Session();
  var cache = new Cache(session);
  var { navigator: navigator$1 } = session;
  function start() {
    session.start();
  }
  function registerAdapter(adapter) {
    session.registerAdapter(adapter);
  }
  function visit(location2, options) {
    session.visit(location2, options);
  }
  function connectStreamSource(source) {
    session.connectStreamSource(source);
  }
  function disconnectStreamSource(source) {
    session.disconnectStreamSource(source);
  }
  function renderStreamMessage(message) {
    session.renderStreamMessage(message);
  }
  function clearCache() {
    console.warn("Please replace `Turbo.clearCache()` with `Turbo.cache.clear()`. The top-level function is deprecated and will be removed in a future version of Turbo.`");
    session.clearCache();
  }
  function setProgressBarDelay(delay) {
    session.setProgressBarDelay(delay);
  }
  function setConfirmMethod(confirmMethod) {
    FormSubmission.confirmMethod = confirmMethod;
  }
  function setFormMode(mode) {
    session.setFormMode(mode);
  }
  var Turbo2 = /* @__PURE__ */ Object.freeze({
    __proto__: null,
    navigator: navigator$1,
    session,
    cache,
    PageRenderer,
    PageSnapshot,
    FrameRenderer,
    start,
    registerAdapter,
    visit,
    connectStreamSource,
    disconnectStreamSource,
    renderStreamMessage,
    clearCache,
    setProgressBarDelay,
    setConfirmMethod,
    setFormMode,
    StreamActions
  });
  var TurboFrameMissingError = class extends Error {
  };
  var FrameController = class {
    constructor(element) {
      this.fetchResponseLoaded = (_fetchResponse) => {
      };
      this.currentFetchRequest = null;
      this.resolveVisitPromise = () => {
      };
      this.connected = false;
      this.hasBeenLoaded = false;
      this.ignoredAttributes = /* @__PURE__ */ new Set();
      this.action = null;
      this.visitCachedSnapshot = ({ element: element2 }) => {
        const frame = element2.querySelector("#" + this.element.id);
        if (frame && this.previousFrameElement) {
          frame.replaceChildren(...this.previousFrameElement.children);
        }
        delete this.previousFrameElement;
      };
      this.element = element;
      this.view = new FrameView(this, this.element);
      this.appearanceObserver = new AppearanceObserver(this, this.element);
      this.formLinkClickObserver = new FormLinkClickObserver(this, this.element);
      this.linkInterceptor = new LinkInterceptor(this, this.element);
      this.restorationIdentifier = uuid();
      this.formSubmitObserver = new FormSubmitObserver(this, this.element);
    }
    connect() {
      if (!this.connected) {
        this.connected = true;
        if (this.loadingStyle == FrameLoadingStyle.lazy) {
          this.appearanceObserver.start();
        } else {
          this.loadSourceURL();
        }
        this.formLinkClickObserver.start();
        this.linkInterceptor.start();
        this.formSubmitObserver.start();
      }
    }
    disconnect() {
      if (this.connected) {
        this.connected = false;
        this.appearanceObserver.stop();
        this.formLinkClickObserver.stop();
        this.linkInterceptor.stop();
        this.formSubmitObserver.stop();
      }
    }
    disabledChanged() {
      if (this.loadingStyle == FrameLoadingStyle.eager) {
        this.loadSourceURL();
      }
    }
    sourceURLChanged() {
      if (this.isIgnoringChangesTo("src"))
        return;
      if (this.element.isConnected) {
        this.complete = false;
      }
      if (this.loadingStyle == FrameLoadingStyle.eager || this.hasBeenLoaded) {
        this.loadSourceURL();
      }
    }
    sourceURLReloaded() {
      const { src } = this.element;
      this.ignoringChangesToAttribute("complete", () => {
        this.element.removeAttribute("complete");
      });
      this.element.src = null;
      this.element.src = src;
      return this.element.loaded;
    }
    completeChanged() {
      if (this.isIgnoringChangesTo("complete"))
        return;
      this.loadSourceURL();
    }
    loadingStyleChanged() {
      if (this.loadingStyle == FrameLoadingStyle.lazy) {
        this.appearanceObserver.start();
      } else {
        this.appearanceObserver.stop();
        this.loadSourceURL();
      }
    }
    async loadSourceURL() {
      if (this.enabled && this.isActive && !this.complete && this.sourceURL) {
        this.element.loaded = this.visit(expandURL(this.sourceURL));
        this.appearanceObserver.stop();
        await this.element.loaded;
        this.hasBeenLoaded = true;
      }
    }
    async loadResponse(fetchResponse) {
      if (fetchResponse.redirected || fetchResponse.succeeded && fetchResponse.isHTML) {
        this.sourceURL = fetchResponse.response.url;
      }
      try {
        const html = await fetchResponse.responseHTML;
        if (html) {
          const document2 = parseHTMLDocument(html);
          const pageSnapshot = PageSnapshot.fromDocument(document2);
          if (pageSnapshot.isVisitable) {
            await this.loadFrameResponse(fetchResponse, document2);
          } else {
            await this.handleUnvisitableFrameResponse(fetchResponse);
          }
        }
      } finally {
        this.fetchResponseLoaded = () => {
        };
      }
    }
    elementAppearedInViewport(element) {
      this.proposeVisitIfNavigatedWithAction(element, element);
      this.loadSourceURL();
    }
    willSubmitFormLinkToLocation(link) {
      return this.shouldInterceptNavigation(link);
    }
    submittedFormLinkToLocation(link, _location, form) {
      const frame = this.findFrameElement(link);
      if (frame)
        form.setAttribute("data-turbo-frame", frame.id);
    }
    shouldInterceptLinkClick(element, _location, _event) {
      return this.shouldInterceptNavigation(element);
    }
    linkClickIntercepted(element, location2) {
      this.navigateFrame(element, location2);
    }
    willSubmitForm(element, submitter) {
      return element.closest("turbo-frame") == this.element && this.shouldInterceptNavigation(element, submitter);
    }
    formSubmitted(element, submitter) {
      if (this.formSubmission) {
        this.formSubmission.stop();
      }
      this.formSubmission = new FormSubmission(this, element, submitter);
      const { fetchRequest } = this.formSubmission;
      this.prepareRequest(fetchRequest);
      this.formSubmission.start();
    }
    prepareRequest(request) {
      var _a;
      request.headers["Turbo-Frame"] = this.id;
      if ((_a = this.currentNavigationElement) === null || _a === void 0 ? void 0 : _a.hasAttribute("data-turbo-stream")) {
        request.acceptResponseType(StreamMessage.contentType);
      }
    }
    requestStarted(_request) {
      markAsBusy(this.element);
    }
    requestPreventedHandlingResponse(_request, _response) {
      this.resolveVisitPromise();
    }
    async requestSucceededWithResponse(request, response) {
      await this.loadResponse(response);
      this.resolveVisitPromise();
    }
    async requestFailedWithResponse(request, response) {
      await this.loadResponse(response);
      this.resolveVisitPromise();
    }
    requestErrored(request, error2) {
      console.error(error2);
      this.resolveVisitPromise();
    }
    requestFinished(_request) {
      clearBusyState(this.element);
    }
    formSubmissionStarted({ formElement }) {
      markAsBusy(formElement, this.findFrameElement(formElement));
    }
    formSubmissionSucceededWithResponse(formSubmission, response) {
      const frame = this.findFrameElement(formSubmission.formElement, formSubmission.submitter);
      frame.delegate.proposeVisitIfNavigatedWithAction(frame, formSubmission.formElement, formSubmission.submitter);
      frame.delegate.loadResponse(response);
      if (!formSubmission.isSafe) {
        session.clearCache();
      }
    }
    formSubmissionFailedWithResponse(formSubmission, fetchResponse) {
      this.element.delegate.loadResponse(fetchResponse);
      session.clearCache();
    }
    formSubmissionErrored(formSubmission, error2) {
      console.error(error2);
    }
    formSubmissionFinished({ formElement }) {
      clearBusyState(formElement, this.findFrameElement(formElement));
    }
    allowsImmediateRender({ element: newFrame }, options) {
      const event = dispatch("turbo:before-frame-render", {
        target: this.element,
        detail: Object.assign({ newFrame }, options),
        cancelable: true
      });
      const { defaultPrevented, detail: { render } } = event;
      if (this.view.renderer && render) {
        this.view.renderer.renderElement = render;
      }
      return !defaultPrevented;
    }
    viewRenderedSnapshot(_snapshot, _isPreview) {
    }
    preloadOnLoadLinksForView(element) {
      session.preloadOnLoadLinksForView(element);
    }
    viewInvalidated() {
    }
    willRenderFrame(currentElement, _newElement) {
      this.previousFrameElement = currentElement.cloneNode(true);
    }
    async loadFrameResponse(fetchResponse, document2) {
      const newFrameElement = await this.extractForeignFrameElement(document2.body);
      if (newFrameElement) {
        const snapshot = new Snapshot(newFrameElement);
        const renderer = new FrameRenderer(this, this.view.snapshot, snapshot, FrameRenderer.renderElement, false, false);
        if (this.view.renderPromise)
          await this.view.renderPromise;
        this.changeHistory();
        await this.view.render(renderer);
        this.complete = true;
        session.frameRendered(fetchResponse, this.element);
        session.frameLoaded(this.element);
        this.fetchResponseLoaded(fetchResponse);
      } else if (this.willHandleFrameMissingFromResponse(fetchResponse)) {
        this.handleFrameMissingFromResponse(fetchResponse);
      }
    }
    async visit(url) {
      var _a;
      const request = new FetchRequest(this, FetchMethod.get, url, new URLSearchParams(), this.element);
      (_a = this.currentFetchRequest) === null || _a === void 0 ? void 0 : _a.cancel();
      this.currentFetchRequest = request;
      return new Promise((resolve) => {
        this.resolveVisitPromise = () => {
          this.resolveVisitPromise = () => {
          };
          this.currentFetchRequest = null;
          resolve();
        };
        request.perform();
      });
    }
    navigateFrame(element, url, submitter) {
      const frame = this.findFrameElement(element, submitter);
      frame.delegate.proposeVisitIfNavigatedWithAction(frame, element, submitter);
      this.withCurrentNavigationElement(element, () => {
        frame.src = url;
      });
    }
    proposeVisitIfNavigatedWithAction(frame, element, submitter) {
      this.action = getVisitAction(submitter, element, frame);
      if (this.action) {
        const pageSnapshot = PageSnapshot.fromElement(frame).clone();
        const { visitCachedSnapshot } = frame.delegate;
        frame.delegate.fetchResponseLoaded = (fetchResponse) => {
          if (frame.src) {
            const { statusCode, redirected } = fetchResponse;
            const responseHTML = frame.ownerDocument.documentElement.outerHTML;
            const response = { statusCode, redirected, responseHTML };
            const options = {
              response,
              visitCachedSnapshot,
              willRender: false,
              updateHistory: false,
              restorationIdentifier: this.restorationIdentifier,
              snapshot: pageSnapshot
            };
            if (this.action)
              options.action = this.action;
            session.visit(frame.src, options);
          }
        };
      }
    }
    changeHistory() {
      if (this.action) {
        const method = getHistoryMethodForAction(this.action);
        session.history.update(method, expandURL(this.element.src || ""), this.restorationIdentifier);
      }
    }
    async handleUnvisitableFrameResponse(fetchResponse) {
      console.warn(`The response (${fetchResponse.statusCode}) from <turbo-frame id="${this.element.id}"> is performing a full page visit due to turbo-visit-control.`);
      await this.visitResponse(fetchResponse.response);
    }
    willHandleFrameMissingFromResponse(fetchResponse) {
      this.element.setAttribute("complete", "");
      const response = fetchResponse.response;
      const visit2 = async (url, options = {}) => {
        if (url instanceof Response) {
          this.visitResponse(url);
        } else {
          session.visit(url, options);
        }
      };
      const event = dispatch("turbo:frame-missing", {
        target: this.element,
        detail: { response, visit: visit2 },
        cancelable: true
      });
      return !event.defaultPrevented;
    }
    handleFrameMissingFromResponse(fetchResponse) {
      this.view.missing();
      this.throwFrameMissingError(fetchResponse);
    }
    throwFrameMissingError(fetchResponse) {
      const message = `The response (${fetchResponse.statusCode}) did not contain the expected <turbo-frame id="${this.element.id}"> and will be ignored. To perform a full page visit instead, set turbo-visit-control to reload.`;
      throw new TurboFrameMissingError(message);
    }
    async visitResponse(response) {
      const wrapped = new FetchResponse(response);
      const responseHTML = await wrapped.responseHTML;
      const { location: location2, redirected, statusCode } = wrapped;
      return session.visit(location2, { response: { redirected, statusCode, responseHTML } });
    }
    findFrameElement(element, submitter) {
      var _a;
      const id = getAttribute("data-turbo-frame", submitter, element) || this.element.getAttribute("target");
      return (_a = getFrameElementById(id)) !== null && _a !== void 0 ? _a : this.element;
    }
    async extractForeignFrameElement(container) {
      let element;
      const id = CSS.escape(this.id);
      try {
        element = activateElement(container.querySelector(`turbo-frame#${id}`), this.sourceURL);
        if (element) {
          return element;
        }
        element = activateElement(container.querySelector(`turbo-frame[src][recurse~=${id}]`), this.sourceURL);
        if (element) {
          await element.loaded;
          return await this.extractForeignFrameElement(element);
        }
      } catch (error2) {
        console.error(error2);
        return new FrameElement();
      }
      return null;
    }
    formActionIsVisitable(form, submitter) {
      const action = getAction(form, submitter);
      return locationIsVisitable(expandURL(action), this.rootLocation);
    }
    shouldInterceptNavigation(element, submitter) {
      const id = getAttribute("data-turbo-frame", submitter, element) || this.element.getAttribute("target");
      if (element instanceof HTMLFormElement && !this.formActionIsVisitable(element, submitter)) {
        return false;
      }
      if (!this.enabled || id == "_top") {
        return false;
      }
      if (id) {
        const frameElement = getFrameElementById(id);
        if (frameElement) {
          return !frameElement.disabled;
        }
      }
      if (!session.elementIsNavigatable(element)) {
        return false;
      }
      if (submitter && !session.elementIsNavigatable(submitter)) {
        return false;
      }
      return true;
    }
    get id() {
      return this.element.id;
    }
    get enabled() {
      return !this.element.disabled;
    }
    get sourceURL() {
      if (this.element.src) {
        return this.element.src;
      }
    }
    set sourceURL(sourceURL) {
      this.ignoringChangesToAttribute("src", () => {
        this.element.src = sourceURL !== null && sourceURL !== void 0 ? sourceURL : null;
      });
    }
    get loadingStyle() {
      return this.element.loading;
    }
    get isLoading() {
      return this.formSubmission !== void 0 || this.resolveVisitPromise() !== void 0;
    }
    get complete() {
      return this.element.hasAttribute("complete");
    }
    set complete(value) {
      this.ignoringChangesToAttribute("complete", () => {
        if (value) {
          this.element.setAttribute("complete", "");
        } else {
          this.element.removeAttribute("complete");
        }
      });
    }
    get isActive() {
      return this.element.isActive && this.connected;
    }
    get rootLocation() {
      var _a;
      const meta = this.element.ownerDocument.querySelector(`meta[name="turbo-root"]`);
      const root = (_a = meta === null || meta === void 0 ? void 0 : meta.content) !== null && _a !== void 0 ? _a : "/";
      return expandURL(root);
    }
    isIgnoringChangesTo(attributeName) {
      return this.ignoredAttributes.has(attributeName);
    }
    ignoringChangesToAttribute(attributeName, callback) {
      this.ignoredAttributes.add(attributeName);
      callback();
      this.ignoredAttributes.delete(attributeName);
    }
    withCurrentNavigationElement(element, callback) {
      this.currentNavigationElement = element;
      callback();
      delete this.currentNavigationElement;
    }
  };
  function getFrameElementById(id) {
    if (id != null) {
      const element = document.getElementById(id);
      if (element instanceof FrameElement) {
        return element;
      }
    }
  }
  function activateElement(element, currentURL) {
    if (element) {
      const src = element.getAttribute("src");
      if (src != null && currentURL != null && urlsAreEqual(src, currentURL)) {
        throw new Error(`Matching <turbo-frame id="${element.id}"> element has a source URL which references itself`);
      }
      if (element.ownerDocument !== document) {
        element = document.importNode(element, true);
      }
      if (element instanceof FrameElement) {
        element.connectedCallback();
        element.disconnectedCallback();
        return element;
      }
    }
  }
  var StreamElement = class _StreamElement extends HTMLElement {
    static async renderElement(newElement) {
      await newElement.performAction();
    }
    async connectedCallback() {
      try {
        await this.render();
      } catch (error2) {
        console.error(error2);
      } finally {
        this.disconnect();
      }
    }
    async render() {
      var _a;
      return (_a = this.renderPromise) !== null && _a !== void 0 ? _a : this.renderPromise = (async () => {
        const event = this.beforeRenderEvent;
        if (this.dispatchEvent(event)) {
          await nextAnimationFrame();
          await event.detail.render(this);
        }
      })();
    }
    disconnect() {
      try {
        this.remove();
      } catch (_a) {
      }
    }
    removeDuplicateTargetChildren() {
      this.duplicateChildren.forEach((c) => c.remove());
    }
    get duplicateChildren() {
      var _a;
      const existingChildren = this.targetElements.flatMap((e) => [...e.children]).filter((c) => !!c.id);
      const newChildrenIds = [...((_a = this.templateContent) === null || _a === void 0 ? void 0 : _a.children) || []].filter((c) => !!c.id).map((c) => c.id);
      return existingChildren.filter((c) => newChildrenIds.includes(c.id));
    }
    get performAction() {
      if (this.action) {
        const actionFunction = StreamActions[this.action];
        if (actionFunction) {
          return actionFunction;
        }
        this.raise("unknown action");
      }
      this.raise("action attribute is missing");
    }
    get targetElements() {
      if (this.target) {
        return this.targetElementsById;
      } else if (this.targets) {
        return this.targetElementsByQuery;
      } else {
        this.raise("target or targets attribute is missing");
      }
    }
    get templateContent() {
      return this.templateElement.content.cloneNode(true);
    }
    get templateElement() {
      if (this.firstElementChild === null) {
        const template = this.ownerDocument.createElement("template");
        this.appendChild(template);
        return template;
      } else if (this.firstElementChild instanceof HTMLTemplateElement) {
        return this.firstElementChild;
      }
      this.raise("first child element must be a <template> element");
    }
    get action() {
      return this.getAttribute("action");
    }
    get target() {
      return this.getAttribute("target");
    }
    get targets() {
      return this.getAttribute("targets");
    }
    raise(message) {
      throw new Error(`${this.description}: ${message}`);
    }
    get description() {
      var _a, _b;
      return (_b = ((_a = this.outerHTML.match(/<[^>]+>/)) !== null && _a !== void 0 ? _a : [])[0]) !== null && _b !== void 0 ? _b : "<turbo-stream>";
    }
    get beforeRenderEvent() {
      return new CustomEvent("turbo:before-stream-render", {
        bubbles: true,
        cancelable: true,
        detail: { newStream: this, render: _StreamElement.renderElement }
      });
    }
    get targetElementsById() {
      var _a;
      const element = (_a = this.ownerDocument) === null || _a === void 0 ? void 0 : _a.getElementById(this.target);
      if (element !== null) {
        return [element];
      } else {
        return [];
      }
    }
    get targetElementsByQuery() {
      var _a;
      const elements = (_a = this.ownerDocument) === null || _a === void 0 ? void 0 : _a.querySelectorAll(this.targets);
      if (elements.length !== 0) {
        return Array.prototype.slice.call(elements);
      } else {
        return [];
      }
    }
  };
  var StreamSourceElement = class extends HTMLElement {
    constructor() {
      super(...arguments);
      this.streamSource = null;
    }
    connectedCallback() {
      this.streamSource = this.src.match(/^ws{1,2}:/) ? new WebSocket(this.src) : new EventSource(this.src);
      connectStreamSource(this.streamSource);
    }
    disconnectedCallback() {
      if (this.streamSource) {
        disconnectStreamSource(this.streamSource);
      }
    }
    get src() {
      return this.getAttribute("src") || "";
    }
  };
  FrameElement.delegateConstructor = FrameController;
  if (customElements.get("turbo-frame") === void 0) {
    customElements.define("turbo-frame", FrameElement);
  }
  if (customElements.get("turbo-stream") === void 0) {
    customElements.define("turbo-stream", StreamElement);
  }
  if (customElements.get("turbo-stream-source") === void 0) {
    customElements.define("turbo-stream-source", StreamSourceElement);
  }
  (() => {
    let element = document.currentScript;
    if (!element)
      return;
    if (element.hasAttribute("data-turbo-suppress-warning"))
      return;
    element = element.parentElement;
    while (element) {
      if (element == document.body) {
        return console.warn(unindent`
        You are loading Turbo from a <script> element inside the <body> element. This is probably not what you meant to do!

        Load your application’s JavaScript bundle inside the <head> element instead. <script> elements in <body> are evaluated with each page change.

        For more information, see: https://turbo.hotwired.dev/handbook/building#working-with-script-elements

        ——
        Suppress this warning by adding a "data-turbo-suppress-warning" attribute to: %s
      `, element.outerHTML);
      }
      element = element.parentElement;
    }
  })();
  window.Turbo = Turbo2;
  start();

  // node_modules/@hotwired/turbo-rails/app/javascript/turbo/cable.js
  var consumer;
  async function getConsumer() {
    return consumer || setConsumer(createConsumer2().then(setConsumer));
  }
  function setConsumer(newConsumer) {
    return consumer = newConsumer;
  }
  async function createConsumer2() {
    const { createConsumer: createConsumer3 } = await Promise.resolve().then(() => (init_src(), src_exports));
    return createConsumer3();
  }
  async function subscribeTo(channel, mixin) {
    const { subscriptions } = await getConsumer();
    return subscriptions.create(channel, mixin);
  }

  // node_modules/@hotwired/turbo-rails/app/javascript/turbo/snakeize.js
  function walk(obj) {
    if (!obj || typeof obj !== "object") return obj;
    if (obj instanceof Date || obj instanceof RegExp) return obj;
    if (Array.isArray(obj)) return obj.map(walk);
    return Object.keys(obj).reduce(function(acc, key) {
      var camel = key[0].toLowerCase() + key.slice(1).replace(/([A-Z]+)/g, function(m, x) {
        return "_" + x.toLowerCase();
      });
      acc[camel] = walk(obj[key]);
      return acc;
    }, {});
  }

  // node_modules/@hotwired/turbo-rails/app/javascript/turbo/cable_stream_source_element.js
  var TurboCableStreamSourceElement = class extends HTMLElement {
    async connectedCallback() {
      connectStreamSource(this);
      this.subscription = await subscribeTo(this.channel, {
        received: this.dispatchMessageEvent.bind(this),
        connected: this.subscriptionConnected.bind(this),
        disconnected: this.subscriptionDisconnected.bind(this)
      });
    }
    disconnectedCallback() {
      disconnectStreamSource(this);
      if (this.subscription) this.subscription.unsubscribe();
    }
    dispatchMessageEvent(data) {
      const event = new MessageEvent("message", { data });
      return this.dispatchEvent(event);
    }
    subscriptionConnected() {
      this.setAttribute("connected", "");
    }
    subscriptionDisconnected() {
      this.removeAttribute("connected");
    }
    get channel() {
      const channel = this.getAttribute("channel");
      const signed_stream_name = this.getAttribute("signed-stream-name");
      return { channel, signed_stream_name, ...walk({ ...this.dataset }) };
    }
  };
  if (customElements.get("turbo-cable-stream-source") === void 0) {
    customElements.define("turbo-cable-stream-source", TurboCableStreamSourceElement);
  }

  // node_modules/@hotwired/turbo-rails/app/javascript/turbo/fetch_requests.js
  function encodeMethodIntoRequestBody(event) {
    if (event.target instanceof HTMLFormElement) {
      const { target: form, detail: { fetchOptions } } = event;
      form.addEventListener("turbo:submit-start", ({ detail: { formSubmission: { submitter } } }) => {
        const body = isBodyInit(fetchOptions.body) ? fetchOptions.body : new URLSearchParams();
        const method = determineFetchMethod(submitter, body, form);
        if (!/get/i.test(method)) {
          if (/post/i.test(method)) {
            body.delete("_method");
          } else {
            body.set("_method", method);
          }
          fetchOptions.method = "post";
        }
      }, { once: true });
    }
  }
  function determineFetchMethod(submitter, body, form) {
    const formMethod = determineFormMethod(submitter);
    const overrideMethod = body.get("_method");
    const method = form.getAttribute("method") || "get";
    if (typeof formMethod == "string") {
      return formMethod;
    } else if (typeof overrideMethod == "string") {
      return overrideMethod;
    } else {
      return method;
    }
  }
  function determineFormMethod(submitter) {
    if (submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement) {
      if (submitter.hasAttribute("formmethod")) {
        return submitter.formMethod;
      } else {
        return null;
      }
    } else {
      return null;
    }
  }
  function isBodyInit(body) {
    return body instanceof FormData || body instanceof URLSearchParams;
  }

  // node_modules/@hotwired/turbo-rails/app/javascript/turbo/index.js
  addEventListener("turbo:before-fetch-request", encodeMethodIntoRequestBody);

  // app/javascript/turbo_actions.js
  Turbo.StreamActions.set_attribute = function() {
    const name = this.getAttribute("attribute");
    const value = this.getAttribute("value");
    this.targetElements.forEach((el) => el.setAttribute(name, value));
  };

  // node_modules/@hotwired/stimulus/dist/stimulus.js
  var EventListener = class {
    constructor(eventTarget, eventName, eventOptions) {
      this.eventTarget = eventTarget;
      this.eventName = eventName;
      this.eventOptions = eventOptions;
      this.unorderedBindings = /* @__PURE__ */ new Set();
    }
    connect() {
      this.eventTarget.addEventListener(this.eventName, this, this.eventOptions);
    }
    disconnect() {
      this.eventTarget.removeEventListener(this.eventName, this, this.eventOptions);
    }
    bindingConnected(binding) {
      this.unorderedBindings.add(binding);
    }
    bindingDisconnected(binding) {
      this.unorderedBindings.delete(binding);
    }
    handleEvent(event) {
      const extendedEvent = extendEvent(event);
      for (const binding of this.bindings) {
        if (extendedEvent.immediatePropagationStopped) {
          break;
        } else {
          binding.handleEvent(extendedEvent);
        }
      }
    }
    hasBindings() {
      return this.unorderedBindings.size > 0;
    }
    get bindings() {
      return Array.from(this.unorderedBindings).sort((left, right) => {
        const leftIndex = left.index, rightIndex = right.index;
        return leftIndex < rightIndex ? -1 : leftIndex > rightIndex ? 1 : 0;
      });
    }
  };
  function extendEvent(event) {
    if ("immediatePropagationStopped" in event) {
      return event;
    } else {
      const { stopImmediatePropagation } = event;
      return Object.assign(event, {
        immediatePropagationStopped: false,
        stopImmediatePropagation() {
          this.immediatePropagationStopped = true;
          stopImmediatePropagation.call(this);
        }
      });
    }
  }
  var Dispatcher = class {
    constructor(application2) {
      this.application = application2;
      this.eventListenerMaps = /* @__PURE__ */ new Map();
      this.started = false;
    }
    start() {
      if (!this.started) {
        this.started = true;
        this.eventListeners.forEach((eventListener) => eventListener.connect());
      }
    }
    stop() {
      if (this.started) {
        this.started = false;
        this.eventListeners.forEach((eventListener) => eventListener.disconnect());
      }
    }
    get eventListeners() {
      return Array.from(this.eventListenerMaps.values()).reduce((listeners, map) => listeners.concat(Array.from(map.values())), []);
    }
    bindingConnected(binding) {
      this.fetchEventListenerForBinding(binding).bindingConnected(binding);
    }
    bindingDisconnected(binding, clearEventListeners = false) {
      this.fetchEventListenerForBinding(binding).bindingDisconnected(binding);
      if (clearEventListeners)
        this.clearEventListenersForBinding(binding);
    }
    handleError(error2, message, detail = {}) {
      this.application.handleError(error2, `Error ${message}`, detail);
    }
    clearEventListenersForBinding(binding) {
      const eventListener = this.fetchEventListenerForBinding(binding);
      if (!eventListener.hasBindings()) {
        eventListener.disconnect();
        this.removeMappedEventListenerFor(binding);
      }
    }
    removeMappedEventListenerFor(binding) {
      const { eventTarget, eventName, eventOptions } = binding;
      const eventListenerMap = this.fetchEventListenerMapForEventTarget(eventTarget);
      const cacheKey = this.cacheKey(eventName, eventOptions);
      eventListenerMap.delete(cacheKey);
      if (eventListenerMap.size == 0)
        this.eventListenerMaps.delete(eventTarget);
    }
    fetchEventListenerForBinding(binding) {
      const { eventTarget, eventName, eventOptions } = binding;
      return this.fetchEventListener(eventTarget, eventName, eventOptions);
    }
    fetchEventListener(eventTarget, eventName, eventOptions) {
      const eventListenerMap = this.fetchEventListenerMapForEventTarget(eventTarget);
      const cacheKey = this.cacheKey(eventName, eventOptions);
      let eventListener = eventListenerMap.get(cacheKey);
      if (!eventListener) {
        eventListener = this.createEventListener(eventTarget, eventName, eventOptions);
        eventListenerMap.set(cacheKey, eventListener);
      }
      return eventListener;
    }
    createEventListener(eventTarget, eventName, eventOptions) {
      const eventListener = new EventListener(eventTarget, eventName, eventOptions);
      if (this.started) {
        eventListener.connect();
      }
      return eventListener;
    }
    fetchEventListenerMapForEventTarget(eventTarget) {
      let eventListenerMap = this.eventListenerMaps.get(eventTarget);
      if (!eventListenerMap) {
        eventListenerMap = /* @__PURE__ */ new Map();
        this.eventListenerMaps.set(eventTarget, eventListenerMap);
      }
      return eventListenerMap;
    }
    cacheKey(eventName, eventOptions) {
      const parts = [eventName];
      Object.keys(eventOptions).sort().forEach((key) => {
        parts.push(`${eventOptions[key] ? "" : "!"}${key}`);
      });
      return parts.join(":");
    }
  };
  var defaultActionDescriptorFilters = {
    stop({ event, value }) {
      if (value)
        event.stopPropagation();
      return true;
    },
    prevent({ event, value }) {
      if (value)
        event.preventDefault();
      return true;
    },
    self({ event, value, element }) {
      if (value) {
        return element === event.target;
      } else {
        return true;
      }
    }
  };
  var descriptorPattern = /^(?:(?:([^.]+?)\+)?(.+?)(?:\.(.+?))?(?:@(window|document))?->)?(.+?)(?:#([^:]+?))(?::(.+))?$/;
  function parseActionDescriptorString(descriptorString) {
    const source = descriptorString.trim();
    const matches = source.match(descriptorPattern) || [];
    let eventName = matches[2];
    let keyFilter = matches[3];
    if (keyFilter && !["keydown", "keyup", "keypress"].includes(eventName)) {
      eventName += `.${keyFilter}`;
      keyFilter = "";
    }
    return {
      eventTarget: parseEventTarget(matches[4]),
      eventName,
      eventOptions: matches[7] ? parseEventOptions(matches[7]) : {},
      identifier: matches[5],
      methodName: matches[6],
      keyFilter: matches[1] || keyFilter
    };
  }
  function parseEventTarget(eventTargetName) {
    if (eventTargetName == "window") {
      return window;
    } else if (eventTargetName == "document") {
      return document;
    }
  }
  function parseEventOptions(eventOptions) {
    return eventOptions.split(":").reduce((options, token) => Object.assign(options, { [token.replace(/^!/, "")]: !/^!/.test(token) }), {});
  }
  function stringifyEventTarget(eventTarget) {
    if (eventTarget == window) {
      return "window";
    } else if (eventTarget == document) {
      return "document";
    }
  }
  function camelize(value) {
    return value.replace(/(?:[_-])([a-z0-9])/g, (_, char) => char.toUpperCase());
  }
  function namespaceCamelize(value) {
    return camelize(value.replace(/--/g, "-").replace(/__/g, "_"));
  }
  function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }
  function dasherize(value) {
    return value.replace(/([A-Z])/g, (_, char) => `-${char.toLowerCase()}`);
  }
  function tokenize(value) {
    return value.match(/[^\s]+/g) || [];
  }
  function isSomething(object) {
    return object !== null && object !== void 0;
  }
  function hasProperty(object, property) {
    return Object.prototype.hasOwnProperty.call(object, property);
  }
  var allModifiers = ["meta", "ctrl", "alt", "shift"];
  var Action = class {
    constructor(element, index, descriptor, schema) {
      this.element = element;
      this.index = index;
      this.eventTarget = descriptor.eventTarget || element;
      this.eventName = descriptor.eventName || getDefaultEventNameForElement(element) || error("missing event name");
      this.eventOptions = descriptor.eventOptions || {};
      this.identifier = descriptor.identifier || error("missing identifier");
      this.methodName = descriptor.methodName || error("missing method name");
      this.keyFilter = descriptor.keyFilter || "";
      this.schema = schema;
    }
    static forToken(token, schema) {
      return new this(token.element, token.index, parseActionDescriptorString(token.content), schema);
    }
    toString() {
      const eventFilter = this.keyFilter ? `.${this.keyFilter}` : "";
      const eventTarget = this.eventTargetName ? `@${this.eventTargetName}` : "";
      return `${this.eventName}${eventFilter}${eventTarget}->${this.identifier}#${this.methodName}`;
    }
    shouldIgnoreKeyboardEvent(event) {
      if (!this.keyFilter) {
        return false;
      }
      const filters = this.keyFilter.split("+");
      if (this.keyFilterDissatisfied(event, filters)) {
        return true;
      }
      const standardFilter = filters.filter((key) => !allModifiers.includes(key))[0];
      if (!standardFilter) {
        return false;
      }
      if (!hasProperty(this.keyMappings, standardFilter)) {
        error(`contains unknown key filter: ${this.keyFilter}`);
      }
      return this.keyMappings[standardFilter].toLowerCase() !== event.key.toLowerCase();
    }
    shouldIgnoreMouseEvent(event) {
      if (!this.keyFilter) {
        return false;
      }
      const filters = [this.keyFilter];
      if (this.keyFilterDissatisfied(event, filters)) {
        return true;
      }
      return false;
    }
    get params() {
      const params = {};
      const pattern = new RegExp(`^data-${this.identifier}-(.+)-param$`, "i");
      for (const { name, value } of Array.from(this.element.attributes)) {
        const match = name.match(pattern);
        const key = match && match[1];
        if (key) {
          params[camelize(key)] = typecast(value);
        }
      }
      return params;
    }
    get eventTargetName() {
      return stringifyEventTarget(this.eventTarget);
    }
    get keyMappings() {
      return this.schema.keyMappings;
    }
    keyFilterDissatisfied(event, filters) {
      const [meta, ctrl, alt, shift] = allModifiers.map((modifier) => filters.includes(modifier));
      return event.metaKey !== meta || event.ctrlKey !== ctrl || event.altKey !== alt || event.shiftKey !== shift;
    }
  };
  var defaultEventNames = {
    a: () => "click",
    button: () => "click",
    form: () => "submit",
    details: () => "toggle",
    input: (e) => e.getAttribute("type") == "submit" ? "click" : "input",
    select: () => "change",
    textarea: () => "input"
  };
  function getDefaultEventNameForElement(element) {
    const tagName = element.tagName.toLowerCase();
    if (tagName in defaultEventNames) {
      return defaultEventNames[tagName](element);
    }
  }
  function error(message) {
    throw new Error(message);
  }
  function typecast(value) {
    try {
      return JSON.parse(value);
    } catch (o_O) {
      return value;
    }
  }
  var Binding = class {
    constructor(context, action) {
      this.context = context;
      this.action = action;
    }
    get index() {
      return this.action.index;
    }
    get eventTarget() {
      return this.action.eventTarget;
    }
    get eventOptions() {
      return this.action.eventOptions;
    }
    get identifier() {
      return this.context.identifier;
    }
    handleEvent(event) {
      const actionEvent = this.prepareActionEvent(event);
      if (this.willBeInvokedByEvent(event) && this.applyEventModifiers(actionEvent)) {
        this.invokeWithEvent(actionEvent);
      }
    }
    get eventName() {
      return this.action.eventName;
    }
    get method() {
      const method = this.controller[this.methodName];
      if (typeof method == "function") {
        return method;
      }
      throw new Error(`Action "${this.action}" references undefined method "${this.methodName}"`);
    }
    applyEventModifiers(event) {
      const { element } = this.action;
      const { actionDescriptorFilters } = this.context.application;
      const { controller } = this.context;
      let passes = true;
      for (const [name, value] of Object.entries(this.eventOptions)) {
        if (name in actionDescriptorFilters) {
          const filter = actionDescriptorFilters[name];
          passes = passes && filter({ name, value, event, element, controller });
        } else {
          continue;
        }
      }
      return passes;
    }
    prepareActionEvent(event) {
      return Object.assign(event, { params: this.action.params });
    }
    invokeWithEvent(event) {
      const { target, currentTarget } = event;
      try {
        this.method.call(this.controller, event);
        this.context.logDebugActivity(this.methodName, { event, target, currentTarget, action: this.methodName });
      } catch (error2) {
        const { identifier, controller, element, index } = this;
        const detail = { identifier, controller, element, index, event };
        this.context.handleError(error2, `invoking action "${this.action}"`, detail);
      }
    }
    willBeInvokedByEvent(event) {
      const eventTarget = event.target;
      if (event instanceof KeyboardEvent && this.action.shouldIgnoreKeyboardEvent(event)) {
        return false;
      }
      if (event instanceof MouseEvent && this.action.shouldIgnoreMouseEvent(event)) {
        return false;
      }
      if (this.element === eventTarget) {
        return true;
      } else if (eventTarget instanceof Element && this.element.contains(eventTarget)) {
        return this.scope.containsElement(eventTarget);
      } else {
        return this.scope.containsElement(this.action.element);
      }
    }
    get controller() {
      return this.context.controller;
    }
    get methodName() {
      return this.action.methodName;
    }
    get element() {
      return this.scope.element;
    }
    get scope() {
      return this.context.scope;
    }
  };
  var ElementObserver = class {
    constructor(element, delegate) {
      this.mutationObserverInit = { attributes: true, childList: true, subtree: true };
      this.element = element;
      this.started = false;
      this.delegate = delegate;
      this.elements = /* @__PURE__ */ new Set();
      this.mutationObserver = new MutationObserver((mutations) => this.processMutations(mutations));
    }
    start() {
      if (!this.started) {
        this.started = true;
        this.mutationObserver.observe(this.element, this.mutationObserverInit);
        this.refresh();
      }
    }
    pause(callback) {
      if (this.started) {
        this.mutationObserver.disconnect();
        this.started = false;
      }
      callback();
      if (!this.started) {
        this.mutationObserver.observe(this.element, this.mutationObserverInit);
        this.started = true;
      }
    }
    stop() {
      if (this.started) {
        this.mutationObserver.takeRecords();
        this.mutationObserver.disconnect();
        this.started = false;
      }
    }
    refresh() {
      if (this.started) {
        const matches = new Set(this.matchElementsInTree());
        for (const element of Array.from(this.elements)) {
          if (!matches.has(element)) {
            this.removeElement(element);
          }
        }
        for (const element of Array.from(matches)) {
          this.addElement(element);
        }
      }
    }
    processMutations(mutations) {
      if (this.started) {
        for (const mutation of mutations) {
          this.processMutation(mutation);
        }
      }
    }
    processMutation(mutation) {
      if (mutation.type == "attributes") {
        this.processAttributeChange(mutation.target, mutation.attributeName);
      } else if (mutation.type == "childList") {
        this.processRemovedNodes(mutation.removedNodes);
        this.processAddedNodes(mutation.addedNodes);
      }
    }
    processAttributeChange(element, attributeName) {
      if (this.elements.has(element)) {
        if (this.delegate.elementAttributeChanged && this.matchElement(element)) {
          this.delegate.elementAttributeChanged(element, attributeName);
        } else {
          this.removeElement(element);
        }
      } else if (this.matchElement(element)) {
        this.addElement(element);
      }
    }
    processRemovedNodes(nodes) {
      for (const node of Array.from(nodes)) {
        const element = this.elementFromNode(node);
        if (element) {
          this.processTree(element, this.removeElement);
        }
      }
    }
    processAddedNodes(nodes) {
      for (const node of Array.from(nodes)) {
        const element = this.elementFromNode(node);
        if (element && this.elementIsActive(element)) {
          this.processTree(element, this.addElement);
        }
      }
    }
    matchElement(element) {
      return this.delegate.matchElement(element);
    }
    matchElementsInTree(tree = this.element) {
      return this.delegate.matchElementsInTree(tree);
    }
    processTree(tree, processor) {
      for (const element of this.matchElementsInTree(tree)) {
        processor.call(this, element);
      }
    }
    elementFromNode(node) {
      if (node.nodeType == Node.ELEMENT_NODE) {
        return node;
      }
    }
    elementIsActive(element) {
      if (element.isConnected != this.element.isConnected) {
        return false;
      } else {
        return this.element.contains(element);
      }
    }
    addElement(element) {
      if (!this.elements.has(element)) {
        if (this.elementIsActive(element)) {
          this.elements.add(element);
          if (this.delegate.elementMatched) {
            this.delegate.elementMatched(element);
          }
        }
      }
    }
    removeElement(element) {
      if (this.elements.has(element)) {
        this.elements.delete(element);
        if (this.delegate.elementUnmatched) {
          this.delegate.elementUnmatched(element);
        }
      }
    }
  };
  var AttributeObserver = class {
    constructor(element, attributeName, delegate) {
      this.attributeName = attributeName;
      this.delegate = delegate;
      this.elementObserver = new ElementObserver(element, this);
    }
    get element() {
      return this.elementObserver.element;
    }
    get selector() {
      return `[${this.attributeName}]`;
    }
    start() {
      this.elementObserver.start();
    }
    pause(callback) {
      this.elementObserver.pause(callback);
    }
    stop() {
      this.elementObserver.stop();
    }
    refresh() {
      this.elementObserver.refresh();
    }
    get started() {
      return this.elementObserver.started;
    }
    matchElement(element) {
      return element.hasAttribute(this.attributeName);
    }
    matchElementsInTree(tree) {
      const match = this.matchElement(tree) ? [tree] : [];
      const matches = Array.from(tree.querySelectorAll(this.selector));
      return match.concat(matches);
    }
    elementMatched(element) {
      if (this.delegate.elementMatchedAttribute) {
        this.delegate.elementMatchedAttribute(element, this.attributeName);
      }
    }
    elementUnmatched(element) {
      if (this.delegate.elementUnmatchedAttribute) {
        this.delegate.elementUnmatchedAttribute(element, this.attributeName);
      }
    }
    elementAttributeChanged(element, attributeName) {
      if (this.delegate.elementAttributeValueChanged && this.attributeName == attributeName) {
        this.delegate.elementAttributeValueChanged(element, attributeName);
      }
    }
  };
  function add(map, key, value) {
    fetch2(map, key).add(value);
  }
  function del(map, key, value) {
    fetch2(map, key).delete(value);
    prune(map, key);
  }
  function fetch2(map, key) {
    let values = map.get(key);
    if (!values) {
      values = /* @__PURE__ */ new Set();
      map.set(key, values);
    }
    return values;
  }
  function prune(map, key) {
    const values = map.get(key);
    if (values != null && values.size == 0) {
      map.delete(key);
    }
  }
  var Multimap = class {
    constructor() {
      this.valuesByKey = /* @__PURE__ */ new Map();
    }
    get keys() {
      return Array.from(this.valuesByKey.keys());
    }
    get values() {
      const sets = Array.from(this.valuesByKey.values());
      return sets.reduce((values, set) => values.concat(Array.from(set)), []);
    }
    get size() {
      const sets = Array.from(this.valuesByKey.values());
      return sets.reduce((size, set) => size + set.size, 0);
    }
    add(key, value) {
      add(this.valuesByKey, key, value);
    }
    delete(key, value) {
      del(this.valuesByKey, key, value);
    }
    has(key, value) {
      const values = this.valuesByKey.get(key);
      return values != null && values.has(value);
    }
    hasKey(key) {
      return this.valuesByKey.has(key);
    }
    hasValue(value) {
      const sets = Array.from(this.valuesByKey.values());
      return sets.some((set) => set.has(value));
    }
    getValuesForKey(key) {
      const values = this.valuesByKey.get(key);
      return values ? Array.from(values) : [];
    }
    getKeysForValue(value) {
      return Array.from(this.valuesByKey).filter(([_key, values]) => values.has(value)).map(([key, _values]) => key);
    }
  };
  var SelectorObserver = class {
    constructor(element, selector, delegate, details) {
      this._selector = selector;
      this.details = details;
      this.elementObserver = new ElementObserver(element, this);
      this.delegate = delegate;
      this.matchesByElement = new Multimap();
    }
    get started() {
      return this.elementObserver.started;
    }
    get selector() {
      return this._selector;
    }
    set selector(selector) {
      this._selector = selector;
      this.refresh();
    }
    start() {
      this.elementObserver.start();
    }
    pause(callback) {
      this.elementObserver.pause(callback);
    }
    stop() {
      this.elementObserver.stop();
    }
    refresh() {
      this.elementObserver.refresh();
    }
    get element() {
      return this.elementObserver.element;
    }
    matchElement(element) {
      const { selector } = this;
      if (selector) {
        const matches = element.matches(selector);
        if (this.delegate.selectorMatchElement) {
          return matches && this.delegate.selectorMatchElement(element, this.details);
        }
        return matches;
      } else {
        return false;
      }
    }
    matchElementsInTree(tree) {
      const { selector } = this;
      if (selector) {
        const match = this.matchElement(tree) ? [tree] : [];
        const matches = Array.from(tree.querySelectorAll(selector)).filter((match2) => this.matchElement(match2));
        return match.concat(matches);
      } else {
        return [];
      }
    }
    elementMatched(element) {
      const { selector } = this;
      if (selector) {
        this.selectorMatched(element, selector);
      }
    }
    elementUnmatched(element) {
      const selectors = this.matchesByElement.getKeysForValue(element);
      for (const selector of selectors) {
        this.selectorUnmatched(element, selector);
      }
    }
    elementAttributeChanged(element, _attributeName) {
      const { selector } = this;
      if (selector) {
        const matches = this.matchElement(element);
        const matchedBefore = this.matchesByElement.has(selector, element);
        if (matches && !matchedBefore) {
          this.selectorMatched(element, selector);
        } else if (!matches && matchedBefore) {
          this.selectorUnmatched(element, selector);
        }
      }
    }
    selectorMatched(element, selector) {
      this.delegate.selectorMatched(element, selector, this.details);
      this.matchesByElement.add(selector, element);
    }
    selectorUnmatched(element, selector) {
      this.delegate.selectorUnmatched(element, selector, this.details);
      this.matchesByElement.delete(selector, element);
    }
  };
  var StringMapObserver = class {
    constructor(element, delegate) {
      this.element = element;
      this.delegate = delegate;
      this.started = false;
      this.stringMap = /* @__PURE__ */ new Map();
      this.mutationObserver = new MutationObserver((mutations) => this.processMutations(mutations));
    }
    start() {
      if (!this.started) {
        this.started = true;
        this.mutationObserver.observe(this.element, { attributes: true, attributeOldValue: true });
        this.refresh();
      }
    }
    stop() {
      if (this.started) {
        this.mutationObserver.takeRecords();
        this.mutationObserver.disconnect();
        this.started = false;
      }
    }
    refresh() {
      if (this.started) {
        for (const attributeName of this.knownAttributeNames) {
          this.refreshAttribute(attributeName, null);
        }
      }
    }
    processMutations(mutations) {
      if (this.started) {
        for (const mutation of mutations) {
          this.processMutation(mutation);
        }
      }
    }
    processMutation(mutation) {
      const attributeName = mutation.attributeName;
      if (attributeName) {
        this.refreshAttribute(attributeName, mutation.oldValue);
      }
    }
    refreshAttribute(attributeName, oldValue) {
      const key = this.delegate.getStringMapKeyForAttribute(attributeName);
      if (key != null) {
        if (!this.stringMap.has(attributeName)) {
          this.stringMapKeyAdded(key, attributeName);
        }
        const value = this.element.getAttribute(attributeName);
        if (this.stringMap.get(attributeName) != value) {
          this.stringMapValueChanged(value, key, oldValue);
        }
        if (value == null) {
          const oldValue2 = this.stringMap.get(attributeName);
          this.stringMap.delete(attributeName);
          if (oldValue2)
            this.stringMapKeyRemoved(key, attributeName, oldValue2);
        } else {
          this.stringMap.set(attributeName, value);
        }
      }
    }
    stringMapKeyAdded(key, attributeName) {
      if (this.delegate.stringMapKeyAdded) {
        this.delegate.stringMapKeyAdded(key, attributeName);
      }
    }
    stringMapValueChanged(value, key, oldValue) {
      if (this.delegate.stringMapValueChanged) {
        this.delegate.stringMapValueChanged(value, key, oldValue);
      }
    }
    stringMapKeyRemoved(key, attributeName, oldValue) {
      if (this.delegate.stringMapKeyRemoved) {
        this.delegate.stringMapKeyRemoved(key, attributeName, oldValue);
      }
    }
    get knownAttributeNames() {
      return Array.from(new Set(this.currentAttributeNames.concat(this.recordedAttributeNames)));
    }
    get currentAttributeNames() {
      return Array.from(this.element.attributes).map((attribute) => attribute.name);
    }
    get recordedAttributeNames() {
      return Array.from(this.stringMap.keys());
    }
  };
  var TokenListObserver = class {
    constructor(element, attributeName, delegate) {
      this.attributeObserver = new AttributeObserver(element, attributeName, this);
      this.delegate = delegate;
      this.tokensByElement = new Multimap();
    }
    get started() {
      return this.attributeObserver.started;
    }
    start() {
      this.attributeObserver.start();
    }
    pause(callback) {
      this.attributeObserver.pause(callback);
    }
    stop() {
      this.attributeObserver.stop();
    }
    refresh() {
      this.attributeObserver.refresh();
    }
    get element() {
      return this.attributeObserver.element;
    }
    get attributeName() {
      return this.attributeObserver.attributeName;
    }
    elementMatchedAttribute(element) {
      this.tokensMatched(this.readTokensForElement(element));
    }
    elementAttributeValueChanged(element) {
      const [unmatchedTokens, matchedTokens] = this.refreshTokensForElement(element);
      this.tokensUnmatched(unmatchedTokens);
      this.tokensMatched(matchedTokens);
    }
    elementUnmatchedAttribute(element) {
      this.tokensUnmatched(this.tokensByElement.getValuesForKey(element));
    }
    tokensMatched(tokens) {
      tokens.forEach((token) => this.tokenMatched(token));
    }
    tokensUnmatched(tokens) {
      tokens.forEach((token) => this.tokenUnmatched(token));
    }
    tokenMatched(token) {
      this.delegate.tokenMatched(token);
      this.tokensByElement.add(token.element, token);
    }
    tokenUnmatched(token) {
      this.delegate.tokenUnmatched(token);
      this.tokensByElement.delete(token.element, token);
    }
    refreshTokensForElement(element) {
      const previousTokens = this.tokensByElement.getValuesForKey(element);
      const currentTokens = this.readTokensForElement(element);
      const firstDifferingIndex = zip(previousTokens, currentTokens).findIndex(([previousToken, currentToken]) => !tokensAreEqual(previousToken, currentToken));
      if (firstDifferingIndex == -1) {
        return [[], []];
      } else {
        return [previousTokens.slice(firstDifferingIndex), currentTokens.slice(firstDifferingIndex)];
      }
    }
    readTokensForElement(element) {
      const attributeName = this.attributeName;
      const tokenString = element.getAttribute(attributeName) || "";
      return parseTokenString(tokenString, element, attributeName);
    }
  };
  function parseTokenString(tokenString, element, attributeName) {
    return tokenString.trim().split(/\s+/).filter((content) => content.length).map((content, index) => ({ element, attributeName, content, index }));
  }
  function zip(left, right) {
    const length = Math.max(left.length, right.length);
    return Array.from({ length }, (_, index) => [left[index], right[index]]);
  }
  function tokensAreEqual(left, right) {
    return left && right && left.index == right.index && left.content == right.content;
  }
  var ValueListObserver = class {
    constructor(element, attributeName, delegate) {
      this.tokenListObserver = new TokenListObserver(element, attributeName, this);
      this.delegate = delegate;
      this.parseResultsByToken = /* @__PURE__ */ new WeakMap();
      this.valuesByTokenByElement = /* @__PURE__ */ new WeakMap();
    }
    get started() {
      return this.tokenListObserver.started;
    }
    start() {
      this.tokenListObserver.start();
    }
    stop() {
      this.tokenListObserver.stop();
    }
    refresh() {
      this.tokenListObserver.refresh();
    }
    get element() {
      return this.tokenListObserver.element;
    }
    get attributeName() {
      return this.tokenListObserver.attributeName;
    }
    tokenMatched(token) {
      const { element } = token;
      const { value } = this.fetchParseResultForToken(token);
      if (value) {
        this.fetchValuesByTokenForElement(element).set(token, value);
        this.delegate.elementMatchedValue(element, value);
      }
    }
    tokenUnmatched(token) {
      const { element } = token;
      const { value } = this.fetchParseResultForToken(token);
      if (value) {
        this.fetchValuesByTokenForElement(element).delete(token);
        this.delegate.elementUnmatchedValue(element, value);
      }
    }
    fetchParseResultForToken(token) {
      let parseResult = this.parseResultsByToken.get(token);
      if (!parseResult) {
        parseResult = this.parseToken(token);
        this.parseResultsByToken.set(token, parseResult);
      }
      return parseResult;
    }
    fetchValuesByTokenForElement(element) {
      let valuesByToken = this.valuesByTokenByElement.get(element);
      if (!valuesByToken) {
        valuesByToken = /* @__PURE__ */ new Map();
        this.valuesByTokenByElement.set(element, valuesByToken);
      }
      return valuesByToken;
    }
    parseToken(token) {
      try {
        const value = this.delegate.parseValueForToken(token);
        return { value };
      } catch (error2) {
        return { error: error2 };
      }
    }
  };
  var BindingObserver = class {
    constructor(context, delegate) {
      this.context = context;
      this.delegate = delegate;
      this.bindingsByAction = /* @__PURE__ */ new Map();
    }
    start() {
      if (!this.valueListObserver) {
        this.valueListObserver = new ValueListObserver(this.element, this.actionAttribute, this);
        this.valueListObserver.start();
      }
    }
    stop() {
      if (this.valueListObserver) {
        this.valueListObserver.stop();
        delete this.valueListObserver;
        this.disconnectAllActions();
      }
    }
    get element() {
      return this.context.element;
    }
    get identifier() {
      return this.context.identifier;
    }
    get actionAttribute() {
      return this.schema.actionAttribute;
    }
    get schema() {
      return this.context.schema;
    }
    get bindings() {
      return Array.from(this.bindingsByAction.values());
    }
    connectAction(action) {
      const binding = new Binding(this.context, action);
      this.bindingsByAction.set(action, binding);
      this.delegate.bindingConnected(binding);
    }
    disconnectAction(action) {
      const binding = this.bindingsByAction.get(action);
      if (binding) {
        this.bindingsByAction.delete(action);
        this.delegate.bindingDisconnected(binding);
      }
    }
    disconnectAllActions() {
      this.bindings.forEach((binding) => this.delegate.bindingDisconnected(binding, true));
      this.bindingsByAction.clear();
    }
    parseValueForToken(token) {
      const action = Action.forToken(token, this.schema);
      if (action.identifier == this.identifier) {
        return action;
      }
    }
    elementMatchedValue(element, action) {
      this.connectAction(action);
    }
    elementUnmatchedValue(element, action) {
      this.disconnectAction(action);
    }
  };
  var ValueObserver = class {
    constructor(context, receiver) {
      this.context = context;
      this.receiver = receiver;
      this.stringMapObserver = new StringMapObserver(this.element, this);
      this.valueDescriptorMap = this.controller.valueDescriptorMap;
    }
    start() {
      this.stringMapObserver.start();
      this.invokeChangedCallbacksForDefaultValues();
    }
    stop() {
      this.stringMapObserver.stop();
    }
    get element() {
      return this.context.element;
    }
    get controller() {
      return this.context.controller;
    }
    getStringMapKeyForAttribute(attributeName) {
      if (attributeName in this.valueDescriptorMap) {
        return this.valueDescriptorMap[attributeName].name;
      }
    }
    stringMapKeyAdded(key, attributeName) {
      const descriptor = this.valueDescriptorMap[attributeName];
      if (!this.hasValue(key)) {
        this.invokeChangedCallback(key, descriptor.writer(this.receiver[key]), descriptor.writer(descriptor.defaultValue));
      }
    }
    stringMapValueChanged(value, name, oldValue) {
      const descriptor = this.valueDescriptorNameMap[name];
      if (value === null)
        return;
      if (oldValue === null) {
        oldValue = descriptor.writer(descriptor.defaultValue);
      }
      this.invokeChangedCallback(name, value, oldValue);
    }
    stringMapKeyRemoved(key, attributeName, oldValue) {
      const descriptor = this.valueDescriptorNameMap[key];
      if (this.hasValue(key)) {
        this.invokeChangedCallback(key, descriptor.writer(this.receiver[key]), oldValue);
      } else {
        this.invokeChangedCallback(key, descriptor.writer(descriptor.defaultValue), oldValue);
      }
    }
    invokeChangedCallbacksForDefaultValues() {
      for (const { key, name, defaultValue, writer } of this.valueDescriptors) {
        if (defaultValue != void 0 && !this.controller.data.has(key)) {
          this.invokeChangedCallback(name, writer(defaultValue), void 0);
        }
      }
    }
    invokeChangedCallback(name, rawValue, rawOldValue) {
      const changedMethodName = `${name}Changed`;
      const changedMethod = this.receiver[changedMethodName];
      if (typeof changedMethod == "function") {
        const descriptor = this.valueDescriptorNameMap[name];
        try {
          const value = descriptor.reader(rawValue);
          let oldValue = rawOldValue;
          if (rawOldValue) {
            oldValue = descriptor.reader(rawOldValue);
          }
          changedMethod.call(this.receiver, value, oldValue);
        } catch (error2) {
          if (error2 instanceof TypeError) {
            error2.message = `Stimulus Value "${this.context.identifier}.${descriptor.name}" - ${error2.message}`;
          }
          throw error2;
        }
      }
    }
    get valueDescriptors() {
      const { valueDescriptorMap } = this;
      return Object.keys(valueDescriptorMap).map((key) => valueDescriptorMap[key]);
    }
    get valueDescriptorNameMap() {
      const descriptors = {};
      Object.keys(this.valueDescriptorMap).forEach((key) => {
        const descriptor = this.valueDescriptorMap[key];
        descriptors[descriptor.name] = descriptor;
      });
      return descriptors;
    }
    hasValue(attributeName) {
      const descriptor = this.valueDescriptorNameMap[attributeName];
      const hasMethodName = `has${capitalize(descriptor.name)}`;
      return this.receiver[hasMethodName];
    }
  };
  var TargetObserver = class {
    constructor(context, delegate) {
      this.context = context;
      this.delegate = delegate;
      this.targetsByName = new Multimap();
    }
    start() {
      if (!this.tokenListObserver) {
        this.tokenListObserver = new TokenListObserver(this.element, this.attributeName, this);
        this.tokenListObserver.start();
      }
    }
    stop() {
      if (this.tokenListObserver) {
        this.disconnectAllTargets();
        this.tokenListObserver.stop();
        delete this.tokenListObserver;
      }
    }
    tokenMatched({ element, content: name }) {
      if (this.scope.containsElement(element)) {
        this.connectTarget(element, name);
      }
    }
    tokenUnmatched({ element, content: name }) {
      this.disconnectTarget(element, name);
    }
    connectTarget(element, name) {
      var _a;
      if (!this.targetsByName.has(name, element)) {
        this.targetsByName.add(name, element);
        (_a = this.tokenListObserver) === null || _a === void 0 ? void 0 : _a.pause(() => this.delegate.targetConnected(element, name));
      }
    }
    disconnectTarget(element, name) {
      var _a;
      if (this.targetsByName.has(name, element)) {
        this.targetsByName.delete(name, element);
        (_a = this.tokenListObserver) === null || _a === void 0 ? void 0 : _a.pause(() => this.delegate.targetDisconnected(element, name));
      }
    }
    disconnectAllTargets() {
      for (const name of this.targetsByName.keys) {
        for (const element of this.targetsByName.getValuesForKey(name)) {
          this.disconnectTarget(element, name);
        }
      }
    }
    get attributeName() {
      return `data-${this.context.identifier}-target`;
    }
    get element() {
      return this.context.element;
    }
    get scope() {
      return this.context.scope;
    }
  };
  function readInheritableStaticArrayValues(constructor, propertyName) {
    const ancestors = getAncestorsForConstructor(constructor);
    return Array.from(ancestors.reduce((values, constructor2) => {
      getOwnStaticArrayValues(constructor2, propertyName).forEach((name) => values.add(name));
      return values;
    }, /* @__PURE__ */ new Set()));
  }
  function readInheritableStaticObjectPairs(constructor, propertyName) {
    const ancestors = getAncestorsForConstructor(constructor);
    return ancestors.reduce((pairs, constructor2) => {
      pairs.push(...getOwnStaticObjectPairs(constructor2, propertyName));
      return pairs;
    }, []);
  }
  function getAncestorsForConstructor(constructor) {
    const ancestors = [];
    while (constructor) {
      ancestors.push(constructor);
      constructor = Object.getPrototypeOf(constructor);
    }
    return ancestors.reverse();
  }
  function getOwnStaticArrayValues(constructor, propertyName) {
    const definition = constructor[propertyName];
    return Array.isArray(definition) ? definition : [];
  }
  function getOwnStaticObjectPairs(constructor, propertyName) {
    const definition = constructor[propertyName];
    return definition ? Object.keys(definition).map((key) => [key, definition[key]]) : [];
  }
  var OutletObserver = class {
    constructor(context, delegate) {
      this.started = false;
      this.context = context;
      this.delegate = delegate;
      this.outletsByName = new Multimap();
      this.outletElementsByName = new Multimap();
      this.selectorObserverMap = /* @__PURE__ */ new Map();
      this.attributeObserverMap = /* @__PURE__ */ new Map();
    }
    start() {
      if (!this.started) {
        this.outletDefinitions.forEach((outletName) => {
          this.setupSelectorObserverForOutlet(outletName);
          this.setupAttributeObserverForOutlet(outletName);
        });
        this.started = true;
        this.dependentContexts.forEach((context) => context.refresh());
      }
    }
    refresh() {
      this.selectorObserverMap.forEach((observer) => observer.refresh());
      this.attributeObserverMap.forEach((observer) => observer.refresh());
    }
    stop() {
      if (this.started) {
        this.started = false;
        this.disconnectAllOutlets();
        this.stopSelectorObservers();
        this.stopAttributeObservers();
      }
    }
    stopSelectorObservers() {
      if (this.selectorObserverMap.size > 0) {
        this.selectorObserverMap.forEach((observer) => observer.stop());
        this.selectorObserverMap.clear();
      }
    }
    stopAttributeObservers() {
      if (this.attributeObserverMap.size > 0) {
        this.attributeObserverMap.forEach((observer) => observer.stop());
        this.attributeObserverMap.clear();
      }
    }
    selectorMatched(element, _selector, { outletName }) {
      const outlet = this.getOutlet(element, outletName);
      if (outlet) {
        this.connectOutlet(outlet, element, outletName);
      }
    }
    selectorUnmatched(element, _selector, { outletName }) {
      const outlet = this.getOutletFromMap(element, outletName);
      if (outlet) {
        this.disconnectOutlet(outlet, element, outletName);
      }
    }
    selectorMatchElement(element, { outletName }) {
      const selector = this.selector(outletName);
      const hasOutlet = this.hasOutlet(element, outletName);
      const hasOutletController = element.matches(`[${this.schema.controllerAttribute}~=${outletName}]`);
      if (selector) {
        return hasOutlet && hasOutletController && element.matches(selector);
      } else {
        return false;
      }
    }
    elementMatchedAttribute(_element, attributeName) {
      const outletName = this.getOutletNameFromOutletAttributeName(attributeName);
      if (outletName) {
        this.updateSelectorObserverForOutlet(outletName);
      }
    }
    elementAttributeValueChanged(_element, attributeName) {
      const outletName = this.getOutletNameFromOutletAttributeName(attributeName);
      if (outletName) {
        this.updateSelectorObserverForOutlet(outletName);
      }
    }
    elementUnmatchedAttribute(_element, attributeName) {
      const outletName = this.getOutletNameFromOutletAttributeName(attributeName);
      if (outletName) {
        this.updateSelectorObserverForOutlet(outletName);
      }
    }
    connectOutlet(outlet, element, outletName) {
      var _a;
      if (!this.outletElementsByName.has(outletName, element)) {
        this.outletsByName.add(outletName, outlet);
        this.outletElementsByName.add(outletName, element);
        (_a = this.selectorObserverMap.get(outletName)) === null || _a === void 0 ? void 0 : _a.pause(() => this.delegate.outletConnected(outlet, element, outletName));
      }
    }
    disconnectOutlet(outlet, element, outletName) {
      var _a;
      if (this.outletElementsByName.has(outletName, element)) {
        this.outletsByName.delete(outletName, outlet);
        this.outletElementsByName.delete(outletName, element);
        (_a = this.selectorObserverMap.get(outletName)) === null || _a === void 0 ? void 0 : _a.pause(() => this.delegate.outletDisconnected(outlet, element, outletName));
      }
    }
    disconnectAllOutlets() {
      for (const outletName of this.outletElementsByName.keys) {
        for (const element of this.outletElementsByName.getValuesForKey(outletName)) {
          for (const outlet of this.outletsByName.getValuesForKey(outletName)) {
            this.disconnectOutlet(outlet, element, outletName);
          }
        }
      }
    }
    updateSelectorObserverForOutlet(outletName) {
      const observer = this.selectorObserverMap.get(outletName);
      if (observer) {
        observer.selector = this.selector(outletName);
      }
    }
    setupSelectorObserverForOutlet(outletName) {
      const selector = this.selector(outletName);
      const selectorObserver = new SelectorObserver(document.body, selector, this, { outletName });
      this.selectorObserverMap.set(outletName, selectorObserver);
      selectorObserver.start();
    }
    setupAttributeObserverForOutlet(outletName) {
      const attributeName = this.attributeNameForOutletName(outletName);
      const attributeObserver = new AttributeObserver(this.scope.element, attributeName, this);
      this.attributeObserverMap.set(outletName, attributeObserver);
      attributeObserver.start();
    }
    selector(outletName) {
      return this.scope.outlets.getSelectorForOutletName(outletName);
    }
    attributeNameForOutletName(outletName) {
      return this.scope.schema.outletAttributeForScope(this.identifier, outletName);
    }
    getOutletNameFromOutletAttributeName(attributeName) {
      return this.outletDefinitions.find((outletName) => this.attributeNameForOutletName(outletName) === attributeName);
    }
    get outletDependencies() {
      const dependencies = new Multimap();
      this.router.modules.forEach((module) => {
        const constructor = module.definition.controllerConstructor;
        const outlets = readInheritableStaticArrayValues(constructor, "outlets");
        outlets.forEach((outlet) => dependencies.add(outlet, module.identifier));
      });
      return dependencies;
    }
    get outletDefinitions() {
      return this.outletDependencies.getKeysForValue(this.identifier);
    }
    get dependentControllerIdentifiers() {
      return this.outletDependencies.getValuesForKey(this.identifier);
    }
    get dependentContexts() {
      const identifiers = this.dependentControllerIdentifiers;
      return this.router.contexts.filter((context) => identifiers.includes(context.identifier));
    }
    hasOutlet(element, outletName) {
      return !!this.getOutlet(element, outletName) || !!this.getOutletFromMap(element, outletName);
    }
    getOutlet(element, outletName) {
      return this.application.getControllerForElementAndIdentifier(element, outletName);
    }
    getOutletFromMap(element, outletName) {
      return this.outletsByName.getValuesForKey(outletName).find((outlet) => outlet.element === element);
    }
    get scope() {
      return this.context.scope;
    }
    get schema() {
      return this.context.schema;
    }
    get identifier() {
      return this.context.identifier;
    }
    get application() {
      return this.context.application;
    }
    get router() {
      return this.application.router;
    }
  };
  var Context = class {
    constructor(module, scope) {
      this.logDebugActivity = (functionName, detail = {}) => {
        const { identifier, controller, element } = this;
        detail = Object.assign({ identifier, controller, element }, detail);
        this.application.logDebugActivity(this.identifier, functionName, detail);
      };
      this.module = module;
      this.scope = scope;
      this.controller = new module.controllerConstructor(this);
      this.bindingObserver = new BindingObserver(this, this.dispatcher);
      this.valueObserver = new ValueObserver(this, this.controller);
      this.targetObserver = new TargetObserver(this, this);
      this.outletObserver = new OutletObserver(this, this);
      try {
        this.controller.initialize();
        this.logDebugActivity("initialize");
      } catch (error2) {
        this.handleError(error2, "initializing controller");
      }
    }
    connect() {
      this.bindingObserver.start();
      this.valueObserver.start();
      this.targetObserver.start();
      this.outletObserver.start();
      try {
        this.controller.connect();
        this.logDebugActivity("connect");
      } catch (error2) {
        this.handleError(error2, "connecting controller");
      }
    }
    refresh() {
      this.outletObserver.refresh();
    }
    disconnect() {
      try {
        this.controller.disconnect();
        this.logDebugActivity("disconnect");
      } catch (error2) {
        this.handleError(error2, "disconnecting controller");
      }
      this.outletObserver.stop();
      this.targetObserver.stop();
      this.valueObserver.stop();
      this.bindingObserver.stop();
    }
    get application() {
      return this.module.application;
    }
    get identifier() {
      return this.module.identifier;
    }
    get schema() {
      return this.application.schema;
    }
    get dispatcher() {
      return this.application.dispatcher;
    }
    get element() {
      return this.scope.element;
    }
    get parentElement() {
      return this.element.parentElement;
    }
    handleError(error2, message, detail = {}) {
      const { identifier, controller, element } = this;
      detail = Object.assign({ identifier, controller, element }, detail);
      this.application.handleError(error2, `Error ${message}`, detail);
    }
    targetConnected(element, name) {
      this.invokeControllerMethod(`${name}TargetConnected`, element);
    }
    targetDisconnected(element, name) {
      this.invokeControllerMethod(`${name}TargetDisconnected`, element);
    }
    outletConnected(outlet, element, name) {
      this.invokeControllerMethod(`${namespaceCamelize(name)}OutletConnected`, outlet, element);
    }
    outletDisconnected(outlet, element, name) {
      this.invokeControllerMethod(`${namespaceCamelize(name)}OutletDisconnected`, outlet, element);
    }
    invokeControllerMethod(methodName, ...args) {
      const controller = this.controller;
      if (typeof controller[methodName] == "function") {
        controller[methodName](...args);
      }
    }
  };
  function bless(constructor) {
    return shadow(constructor, getBlessedProperties(constructor));
  }
  function shadow(constructor, properties) {
    const shadowConstructor = extend2(constructor);
    const shadowProperties = getShadowProperties(constructor.prototype, properties);
    Object.defineProperties(shadowConstructor.prototype, shadowProperties);
    return shadowConstructor;
  }
  function getBlessedProperties(constructor) {
    const blessings = readInheritableStaticArrayValues(constructor, "blessings");
    return blessings.reduce((blessedProperties, blessing) => {
      const properties = blessing(constructor);
      for (const key in properties) {
        const descriptor = blessedProperties[key] || {};
        blessedProperties[key] = Object.assign(descriptor, properties[key]);
      }
      return blessedProperties;
    }, {});
  }
  function getShadowProperties(prototype, properties) {
    return getOwnKeys(properties).reduce((shadowProperties, key) => {
      const descriptor = getShadowedDescriptor(prototype, properties, key);
      if (descriptor) {
        Object.assign(shadowProperties, { [key]: descriptor });
      }
      return shadowProperties;
    }, {});
  }
  function getShadowedDescriptor(prototype, properties, key) {
    const shadowingDescriptor = Object.getOwnPropertyDescriptor(prototype, key);
    const shadowedByValue = shadowingDescriptor && "value" in shadowingDescriptor;
    if (!shadowedByValue) {
      const descriptor = Object.getOwnPropertyDescriptor(properties, key).value;
      if (shadowingDescriptor) {
        descriptor.get = shadowingDescriptor.get || descriptor.get;
        descriptor.set = shadowingDescriptor.set || descriptor.set;
      }
      return descriptor;
    }
  }
  var getOwnKeys = (() => {
    if (typeof Object.getOwnPropertySymbols == "function") {
      return (object) => [...Object.getOwnPropertyNames(object), ...Object.getOwnPropertySymbols(object)];
    } else {
      return Object.getOwnPropertyNames;
    }
  })();
  var extend2 = (() => {
    function extendWithReflect(constructor) {
      function extended() {
        return Reflect.construct(constructor, arguments, new.target);
      }
      extended.prototype = Object.create(constructor.prototype, {
        constructor: { value: extended }
      });
      Reflect.setPrototypeOf(extended, constructor);
      return extended;
    }
    function testReflectExtension() {
      const a = function() {
        this.a.call(this);
      };
      const b = extendWithReflect(a);
      b.prototype.a = function() {
      };
      return new b();
    }
    try {
      testReflectExtension();
      return extendWithReflect;
    } catch (error2) {
      return (constructor) => class extended extends constructor {
      };
    }
  })();
  function blessDefinition(definition) {
    return {
      identifier: definition.identifier,
      controllerConstructor: bless(definition.controllerConstructor)
    };
  }
  var Module = class {
    constructor(application2, definition) {
      this.application = application2;
      this.definition = blessDefinition(definition);
      this.contextsByScope = /* @__PURE__ */ new WeakMap();
      this.connectedContexts = /* @__PURE__ */ new Set();
    }
    get identifier() {
      return this.definition.identifier;
    }
    get controllerConstructor() {
      return this.definition.controllerConstructor;
    }
    get contexts() {
      return Array.from(this.connectedContexts);
    }
    connectContextForScope(scope) {
      const context = this.fetchContextForScope(scope);
      this.connectedContexts.add(context);
      context.connect();
    }
    disconnectContextForScope(scope) {
      const context = this.contextsByScope.get(scope);
      if (context) {
        this.connectedContexts.delete(context);
        context.disconnect();
      }
    }
    fetchContextForScope(scope) {
      let context = this.contextsByScope.get(scope);
      if (!context) {
        context = new Context(this, scope);
        this.contextsByScope.set(scope, context);
      }
      return context;
    }
  };
  var ClassMap = class {
    constructor(scope) {
      this.scope = scope;
    }
    has(name) {
      return this.data.has(this.getDataKey(name));
    }
    get(name) {
      return this.getAll(name)[0];
    }
    getAll(name) {
      const tokenString = this.data.get(this.getDataKey(name)) || "";
      return tokenize(tokenString);
    }
    getAttributeName(name) {
      return this.data.getAttributeNameForKey(this.getDataKey(name));
    }
    getDataKey(name) {
      return `${name}-class`;
    }
    get data() {
      return this.scope.data;
    }
  };
  var DataMap = class {
    constructor(scope) {
      this.scope = scope;
    }
    get element() {
      return this.scope.element;
    }
    get identifier() {
      return this.scope.identifier;
    }
    get(key) {
      const name = this.getAttributeNameForKey(key);
      return this.element.getAttribute(name);
    }
    set(key, value) {
      const name = this.getAttributeNameForKey(key);
      this.element.setAttribute(name, value);
      return this.get(key);
    }
    has(key) {
      const name = this.getAttributeNameForKey(key);
      return this.element.hasAttribute(name);
    }
    delete(key) {
      if (this.has(key)) {
        const name = this.getAttributeNameForKey(key);
        this.element.removeAttribute(name);
        return true;
      } else {
        return false;
      }
    }
    getAttributeNameForKey(key) {
      return `data-${this.identifier}-${dasherize(key)}`;
    }
  };
  var Guide = class {
    constructor(logger) {
      this.warnedKeysByObject = /* @__PURE__ */ new WeakMap();
      this.logger = logger;
    }
    warn(object, key, message) {
      let warnedKeys = this.warnedKeysByObject.get(object);
      if (!warnedKeys) {
        warnedKeys = /* @__PURE__ */ new Set();
        this.warnedKeysByObject.set(object, warnedKeys);
      }
      if (!warnedKeys.has(key)) {
        warnedKeys.add(key);
        this.logger.warn(message, object);
      }
    }
  };
  function attributeValueContainsToken(attributeName, token) {
    return `[${attributeName}~="${token}"]`;
  }
  var TargetSet = class {
    constructor(scope) {
      this.scope = scope;
    }
    get element() {
      return this.scope.element;
    }
    get identifier() {
      return this.scope.identifier;
    }
    get schema() {
      return this.scope.schema;
    }
    has(targetName) {
      return this.find(targetName) != null;
    }
    find(...targetNames) {
      return targetNames.reduce((target, targetName) => target || this.findTarget(targetName) || this.findLegacyTarget(targetName), void 0);
    }
    findAll(...targetNames) {
      return targetNames.reduce((targets, targetName) => [
        ...targets,
        ...this.findAllTargets(targetName),
        ...this.findAllLegacyTargets(targetName)
      ], []);
    }
    findTarget(targetName) {
      const selector = this.getSelectorForTargetName(targetName);
      return this.scope.findElement(selector);
    }
    findAllTargets(targetName) {
      const selector = this.getSelectorForTargetName(targetName);
      return this.scope.findAllElements(selector);
    }
    getSelectorForTargetName(targetName) {
      const attributeName = this.schema.targetAttributeForScope(this.identifier);
      return attributeValueContainsToken(attributeName, targetName);
    }
    findLegacyTarget(targetName) {
      const selector = this.getLegacySelectorForTargetName(targetName);
      return this.deprecate(this.scope.findElement(selector), targetName);
    }
    findAllLegacyTargets(targetName) {
      const selector = this.getLegacySelectorForTargetName(targetName);
      return this.scope.findAllElements(selector).map((element) => this.deprecate(element, targetName));
    }
    getLegacySelectorForTargetName(targetName) {
      const targetDescriptor = `${this.identifier}.${targetName}`;
      return attributeValueContainsToken(this.schema.targetAttribute, targetDescriptor);
    }
    deprecate(element, targetName) {
      if (element) {
        const { identifier } = this;
        const attributeName = this.schema.targetAttribute;
        const revisedAttributeName = this.schema.targetAttributeForScope(identifier);
        this.guide.warn(element, `target:${targetName}`, `Please replace ${attributeName}="${identifier}.${targetName}" with ${revisedAttributeName}="${targetName}". The ${attributeName} attribute is deprecated and will be removed in a future version of Stimulus.`);
      }
      return element;
    }
    get guide() {
      return this.scope.guide;
    }
  };
  var OutletSet = class {
    constructor(scope, controllerElement) {
      this.scope = scope;
      this.controllerElement = controllerElement;
    }
    get element() {
      return this.scope.element;
    }
    get identifier() {
      return this.scope.identifier;
    }
    get schema() {
      return this.scope.schema;
    }
    has(outletName) {
      return this.find(outletName) != null;
    }
    find(...outletNames) {
      return outletNames.reduce((outlet, outletName) => outlet || this.findOutlet(outletName), void 0);
    }
    findAll(...outletNames) {
      return outletNames.reduce((outlets, outletName) => [...outlets, ...this.findAllOutlets(outletName)], []);
    }
    getSelectorForOutletName(outletName) {
      const attributeName = this.schema.outletAttributeForScope(this.identifier, outletName);
      return this.controllerElement.getAttribute(attributeName);
    }
    findOutlet(outletName) {
      const selector = this.getSelectorForOutletName(outletName);
      if (selector)
        return this.findElement(selector, outletName);
    }
    findAllOutlets(outletName) {
      const selector = this.getSelectorForOutletName(outletName);
      return selector ? this.findAllElements(selector, outletName) : [];
    }
    findElement(selector, outletName) {
      const elements = this.scope.queryElements(selector);
      return elements.filter((element) => this.matchesElement(element, selector, outletName))[0];
    }
    findAllElements(selector, outletName) {
      const elements = this.scope.queryElements(selector);
      return elements.filter((element) => this.matchesElement(element, selector, outletName));
    }
    matchesElement(element, selector, outletName) {
      const controllerAttribute = element.getAttribute(this.scope.schema.controllerAttribute) || "";
      return element.matches(selector) && controllerAttribute.split(" ").includes(outletName);
    }
  };
  var Scope = class _Scope {
    constructor(schema, element, identifier, logger) {
      this.targets = new TargetSet(this);
      this.classes = new ClassMap(this);
      this.data = new DataMap(this);
      this.containsElement = (element2) => {
        return element2.closest(this.controllerSelector) === this.element;
      };
      this.schema = schema;
      this.element = element;
      this.identifier = identifier;
      this.guide = new Guide(logger);
      this.outlets = new OutletSet(this.documentScope, element);
    }
    findElement(selector) {
      return this.element.matches(selector) ? this.element : this.queryElements(selector).find(this.containsElement);
    }
    findAllElements(selector) {
      return [
        ...this.element.matches(selector) ? [this.element] : [],
        ...this.queryElements(selector).filter(this.containsElement)
      ];
    }
    queryElements(selector) {
      return Array.from(this.element.querySelectorAll(selector));
    }
    get controllerSelector() {
      return attributeValueContainsToken(this.schema.controllerAttribute, this.identifier);
    }
    get isDocumentScope() {
      return this.element === document.documentElement;
    }
    get documentScope() {
      return this.isDocumentScope ? this : new _Scope(this.schema, document.documentElement, this.identifier, this.guide.logger);
    }
  };
  var ScopeObserver = class {
    constructor(element, schema, delegate) {
      this.element = element;
      this.schema = schema;
      this.delegate = delegate;
      this.valueListObserver = new ValueListObserver(this.element, this.controllerAttribute, this);
      this.scopesByIdentifierByElement = /* @__PURE__ */ new WeakMap();
      this.scopeReferenceCounts = /* @__PURE__ */ new WeakMap();
    }
    start() {
      this.valueListObserver.start();
    }
    stop() {
      this.valueListObserver.stop();
    }
    get controllerAttribute() {
      return this.schema.controllerAttribute;
    }
    parseValueForToken(token) {
      const { element, content: identifier } = token;
      return this.parseValueForElementAndIdentifier(element, identifier);
    }
    parseValueForElementAndIdentifier(element, identifier) {
      const scopesByIdentifier = this.fetchScopesByIdentifierForElement(element);
      let scope = scopesByIdentifier.get(identifier);
      if (!scope) {
        scope = this.delegate.createScopeForElementAndIdentifier(element, identifier);
        scopesByIdentifier.set(identifier, scope);
      }
      return scope;
    }
    elementMatchedValue(element, value) {
      const referenceCount = (this.scopeReferenceCounts.get(value) || 0) + 1;
      this.scopeReferenceCounts.set(value, referenceCount);
      if (referenceCount == 1) {
        this.delegate.scopeConnected(value);
      }
    }
    elementUnmatchedValue(element, value) {
      const referenceCount = this.scopeReferenceCounts.get(value);
      if (referenceCount) {
        this.scopeReferenceCounts.set(value, referenceCount - 1);
        if (referenceCount == 1) {
          this.delegate.scopeDisconnected(value);
        }
      }
    }
    fetchScopesByIdentifierForElement(element) {
      let scopesByIdentifier = this.scopesByIdentifierByElement.get(element);
      if (!scopesByIdentifier) {
        scopesByIdentifier = /* @__PURE__ */ new Map();
        this.scopesByIdentifierByElement.set(element, scopesByIdentifier);
      }
      return scopesByIdentifier;
    }
  };
  var Router = class {
    constructor(application2) {
      this.application = application2;
      this.scopeObserver = new ScopeObserver(this.element, this.schema, this);
      this.scopesByIdentifier = new Multimap();
      this.modulesByIdentifier = /* @__PURE__ */ new Map();
    }
    get element() {
      return this.application.element;
    }
    get schema() {
      return this.application.schema;
    }
    get logger() {
      return this.application.logger;
    }
    get controllerAttribute() {
      return this.schema.controllerAttribute;
    }
    get modules() {
      return Array.from(this.modulesByIdentifier.values());
    }
    get contexts() {
      return this.modules.reduce((contexts, module) => contexts.concat(module.contexts), []);
    }
    start() {
      this.scopeObserver.start();
    }
    stop() {
      this.scopeObserver.stop();
    }
    loadDefinition(definition) {
      this.unloadIdentifier(definition.identifier);
      const module = new Module(this.application, definition);
      this.connectModule(module);
      const afterLoad = definition.controllerConstructor.afterLoad;
      if (afterLoad) {
        afterLoad.call(definition.controllerConstructor, definition.identifier, this.application);
      }
    }
    unloadIdentifier(identifier) {
      const module = this.modulesByIdentifier.get(identifier);
      if (module) {
        this.disconnectModule(module);
      }
    }
    getContextForElementAndIdentifier(element, identifier) {
      const module = this.modulesByIdentifier.get(identifier);
      if (module) {
        return module.contexts.find((context) => context.element == element);
      }
    }
    proposeToConnectScopeForElementAndIdentifier(element, identifier) {
      const scope = this.scopeObserver.parseValueForElementAndIdentifier(element, identifier);
      if (scope) {
        this.scopeObserver.elementMatchedValue(scope.element, scope);
      } else {
        console.error(`Couldn't find or create scope for identifier: "${identifier}" and element:`, element);
      }
    }
    handleError(error2, message, detail) {
      this.application.handleError(error2, message, detail);
    }
    createScopeForElementAndIdentifier(element, identifier) {
      return new Scope(this.schema, element, identifier, this.logger);
    }
    scopeConnected(scope) {
      this.scopesByIdentifier.add(scope.identifier, scope);
      const module = this.modulesByIdentifier.get(scope.identifier);
      if (module) {
        module.connectContextForScope(scope);
      }
    }
    scopeDisconnected(scope) {
      this.scopesByIdentifier.delete(scope.identifier, scope);
      const module = this.modulesByIdentifier.get(scope.identifier);
      if (module) {
        module.disconnectContextForScope(scope);
      }
    }
    connectModule(module) {
      this.modulesByIdentifier.set(module.identifier, module);
      const scopes = this.scopesByIdentifier.getValuesForKey(module.identifier);
      scopes.forEach((scope) => module.connectContextForScope(scope));
    }
    disconnectModule(module) {
      this.modulesByIdentifier.delete(module.identifier);
      const scopes = this.scopesByIdentifier.getValuesForKey(module.identifier);
      scopes.forEach((scope) => module.disconnectContextForScope(scope));
    }
  };
  var defaultSchema = {
    controllerAttribute: "data-controller",
    actionAttribute: "data-action",
    targetAttribute: "data-target",
    targetAttributeForScope: (identifier) => `data-${identifier}-target`,
    outletAttributeForScope: (identifier, outlet) => `data-${identifier}-${outlet}-outlet`,
    keyMappings: Object.assign(Object.assign({ enter: "Enter", tab: "Tab", esc: "Escape", space: " ", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", home: "Home", end: "End", page_up: "PageUp", page_down: "PageDown" }, objectFromEntries("abcdefghijklmnopqrstuvwxyz".split("").map((c) => [c, c]))), objectFromEntries("0123456789".split("").map((n) => [n, n])))
  };
  function objectFromEntries(array) {
    return array.reduce((memo, [k, v]) => Object.assign(Object.assign({}, memo), { [k]: v }), {});
  }
  var Application = class {
    constructor(element = document.documentElement, schema = defaultSchema) {
      this.logger = console;
      this.debug = false;
      this.logDebugActivity = (identifier, functionName, detail = {}) => {
        if (this.debug) {
          this.logFormattedMessage(identifier, functionName, detail);
        }
      };
      this.element = element;
      this.schema = schema;
      this.dispatcher = new Dispatcher(this);
      this.router = new Router(this);
      this.actionDescriptorFilters = Object.assign({}, defaultActionDescriptorFilters);
    }
    static start(element, schema) {
      const application2 = new this(element, schema);
      application2.start();
      return application2;
    }
    async start() {
      await domReady();
      this.logDebugActivity("application", "starting");
      this.dispatcher.start();
      this.router.start();
      this.logDebugActivity("application", "start");
    }
    stop() {
      this.logDebugActivity("application", "stopping");
      this.dispatcher.stop();
      this.router.stop();
      this.logDebugActivity("application", "stop");
    }
    register(identifier, controllerConstructor) {
      this.load({ identifier, controllerConstructor });
    }
    registerActionOption(name, filter) {
      this.actionDescriptorFilters[name] = filter;
    }
    load(head, ...rest) {
      const definitions = Array.isArray(head) ? head : [head, ...rest];
      definitions.forEach((definition) => {
        if (definition.controllerConstructor.shouldLoad) {
          this.router.loadDefinition(definition);
        }
      });
    }
    unload(head, ...rest) {
      const identifiers = Array.isArray(head) ? head : [head, ...rest];
      identifiers.forEach((identifier) => this.router.unloadIdentifier(identifier));
    }
    get controllers() {
      return this.router.contexts.map((context) => context.controller);
    }
    getControllerForElementAndIdentifier(element, identifier) {
      const context = this.router.getContextForElementAndIdentifier(element, identifier);
      return context ? context.controller : null;
    }
    handleError(error2, message, detail) {
      var _a;
      this.logger.error(`%s

%o

%o`, message, error2, detail);
      (_a = window.onerror) === null || _a === void 0 ? void 0 : _a.call(window, message, "", 0, 0, error2);
    }
    logFormattedMessage(identifier, functionName, detail = {}) {
      detail = Object.assign({ application: this }, detail);
      this.logger.groupCollapsed(`${identifier} #${functionName}`);
      this.logger.log("details:", Object.assign({}, detail));
      this.logger.groupEnd();
    }
  };
  function domReady() {
    return new Promise((resolve) => {
      if (document.readyState == "loading") {
        document.addEventListener("DOMContentLoaded", () => resolve());
      } else {
        resolve();
      }
    });
  }
  function ClassPropertiesBlessing(constructor) {
    const classes = readInheritableStaticArrayValues(constructor, "classes");
    return classes.reduce((properties, classDefinition) => {
      return Object.assign(properties, propertiesForClassDefinition(classDefinition));
    }, {});
  }
  function propertiesForClassDefinition(key) {
    return {
      [`${key}Class`]: {
        get() {
          const { classes } = this;
          if (classes.has(key)) {
            return classes.get(key);
          } else {
            const attribute = classes.getAttributeName(key);
            throw new Error(`Missing attribute "${attribute}"`);
          }
        }
      },
      [`${key}Classes`]: {
        get() {
          return this.classes.getAll(key);
        }
      },
      [`has${capitalize(key)}Class`]: {
        get() {
          return this.classes.has(key);
        }
      }
    };
  }
  function OutletPropertiesBlessing(constructor) {
    const outlets = readInheritableStaticArrayValues(constructor, "outlets");
    return outlets.reduce((properties, outletDefinition) => {
      return Object.assign(properties, propertiesForOutletDefinition(outletDefinition));
    }, {});
  }
  function getOutletController(controller, element, identifier) {
    return controller.application.getControllerForElementAndIdentifier(element, identifier);
  }
  function getControllerAndEnsureConnectedScope(controller, element, outletName) {
    let outletController = getOutletController(controller, element, outletName);
    if (outletController)
      return outletController;
    controller.application.router.proposeToConnectScopeForElementAndIdentifier(element, outletName);
    outletController = getOutletController(controller, element, outletName);
    if (outletController)
      return outletController;
  }
  function propertiesForOutletDefinition(name) {
    const camelizedName = namespaceCamelize(name);
    return {
      [`${camelizedName}Outlet`]: {
        get() {
          const outletElement = this.outlets.find(name);
          const selector = this.outlets.getSelectorForOutletName(name);
          if (outletElement) {
            const outletController = getControllerAndEnsureConnectedScope(this, outletElement, name);
            if (outletController)
              return outletController;
            throw new Error(`The provided outlet element is missing an outlet controller "${name}" instance for host controller "${this.identifier}"`);
          }
          throw new Error(`Missing outlet element "${name}" for host controller "${this.identifier}". Stimulus couldn't find a matching outlet element using selector "${selector}".`);
        }
      },
      [`${camelizedName}Outlets`]: {
        get() {
          const outlets = this.outlets.findAll(name);
          if (outlets.length > 0) {
            return outlets.map((outletElement) => {
              const outletController = getControllerAndEnsureConnectedScope(this, outletElement, name);
              if (outletController)
                return outletController;
              console.warn(`The provided outlet element is missing an outlet controller "${name}" instance for host controller "${this.identifier}"`, outletElement);
            }).filter((controller) => controller);
          }
          return [];
        }
      },
      [`${camelizedName}OutletElement`]: {
        get() {
          const outletElement = this.outlets.find(name);
          const selector = this.outlets.getSelectorForOutletName(name);
          if (outletElement) {
            return outletElement;
          } else {
            throw new Error(`Missing outlet element "${name}" for host controller "${this.identifier}". Stimulus couldn't find a matching outlet element using selector "${selector}".`);
          }
        }
      },
      [`${camelizedName}OutletElements`]: {
        get() {
          return this.outlets.findAll(name);
        }
      },
      [`has${capitalize(camelizedName)}Outlet`]: {
        get() {
          return this.outlets.has(name);
        }
      }
    };
  }
  function TargetPropertiesBlessing(constructor) {
    const targets = readInheritableStaticArrayValues(constructor, "targets");
    return targets.reduce((properties, targetDefinition) => {
      return Object.assign(properties, propertiesForTargetDefinition(targetDefinition));
    }, {});
  }
  function propertiesForTargetDefinition(name) {
    return {
      [`${name}Target`]: {
        get() {
          const target = this.targets.find(name);
          if (target) {
            return target;
          } else {
            throw new Error(`Missing target element "${name}" for "${this.identifier}" controller`);
          }
        }
      },
      [`${name}Targets`]: {
        get() {
          return this.targets.findAll(name);
        }
      },
      [`has${capitalize(name)}Target`]: {
        get() {
          return this.targets.has(name);
        }
      }
    };
  }
  function ValuePropertiesBlessing(constructor) {
    const valueDefinitionPairs = readInheritableStaticObjectPairs(constructor, "values");
    const propertyDescriptorMap = {
      valueDescriptorMap: {
        get() {
          return valueDefinitionPairs.reduce((result, valueDefinitionPair) => {
            const valueDescriptor = parseValueDefinitionPair(valueDefinitionPair, this.identifier);
            const attributeName = this.data.getAttributeNameForKey(valueDescriptor.key);
            return Object.assign(result, { [attributeName]: valueDescriptor });
          }, {});
        }
      }
    };
    return valueDefinitionPairs.reduce((properties, valueDefinitionPair) => {
      return Object.assign(properties, propertiesForValueDefinitionPair(valueDefinitionPair));
    }, propertyDescriptorMap);
  }
  function propertiesForValueDefinitionPair(valueDefinitionPair, controller) {
    const definition = parseValueDefinitionPair(valueDefinitionPair, controller);
    const { key, name, reader: read, writer: write } = definition;
    return {
      [name]: {
        get() {
          const value = this.data.get(key);
          if (value !== null) {
            return read(value);
          } else {
            return definition.defaultValue;
          }
        },
        set(value) {
          if (value === void 0) {
            this.data.delete(key);
          } else {
            this.data.set(key, write(value));
          }
        }
      },
      [`has${capitalize(name)}`]: {
        get() {
          return this.data.has(key) || definition.hasCustomDefaultValue;
        }
      }
    };
  }
  function parseValueDefinitionPair([token, typeDefinition], controller) {
    return valueDescriptorForTokenAndTypeDefinition({
      controller,
      token,
      typeDefinition
    });
  }
  function parseValueTypeConstant(constant) {
    switch (constant) {
      case Array:
        return "array";
      case Boolean:
        return "boolean";
      case Number:
        return "number";
      case Object:
        return "object";
      case String:
        return "string";
    }
  }
  function parseValueTypeDefault(defaultValue) {
    switch (typeof defaultValue) {
      case "boolean":
        return "boolean";
      case "number":
        return "number";
      case "string":
        return "string";
    }
    if (Array.isArray(defaultValue))
      return "array";
    if (Object.prototype.toString.call(defaultValue) === "[object Object]")
      return "object";
  }
  function parseValueTypeObject(payload) {
    const { controller, token, typeObject } = payload;
    const hasType = isSomething(typeObject.type);
    const hasDefault = isSomething(typeObject.default);
    const fullObject = hasType && hasDefault;
    const onlyType = hasType && !hasDefault;
    const onlyDefault = !hasType && hasDefault;
    const typeFromObject = parseValueTypeConstant(typeObject.type);
    const typeFromDefaultValue = parseValueTypeDefault(payload.typeObject.default);
    if (onlyType)
      return typeFromObject;
    if (onlyDefault)
      return typeFromDefaultValue;
    if (typeFromObject !== typeFromDefaultValue) {
      const propertyPath = controller ? `${controller}.${token}` : token;
      throw new Error(`The specified default value for the Stimulus Value "${propertyPath}" must match the defined type "${typeFromObject}". The provided default value of "${typeObject.default}" is of type "${typeFromDefaultValue}".`);
    }
    if (fullObject)
      return typeFromObject;
  }
  function parseValueTypeDefinition(payload) {
    const { controller, token, typeDefinition } = payload;
    const typeObject = { controller, token, typeObject: typeDefinition };
    const typeFromObject = parseValueTypeObject(typeObject);
    const typeFromDefaultValue = parseValueTypeDefault(typeDefinition);
    const typeFromConstant = parseValueTypeConstant(typeDefinition);
    const type = typeFromObject || typeFromDefaultValue || typeFromConstant;
    if (type)
      return type;
    const propertyPath = controller ? `${controller}.${typeDefinition}` : token;
    throw new Error(`Unknown value type "${propertyPath}" for "${token}" value`);
  }
  function defaultValueForDefinition(typeDefinition) {
    const constant = parseValueTypeConstant(typeDefinition);
    if (constant)
      return defaultValuesByType[constant];
    const hasDefault = hasProperty(typeDefinition, "default");
    const hasType = hasProperty(typeDefinition, "type");
    const typeObject = typeDefinition;
    if (hasDefault)
      return typeObject.default;
    if (hasType) {
      const { type } = typeObject;
      const constantFromType = parseValueTypeConstant(type);
      if (constantFromType)
        return defaultValuesByType[constantFromType];
    }
    return typeDefinition;
  }
  function valueDescriptorForTokenAndTypeDefinition(payload) {
    const { token, typeDefinition } = payload;
    const key = `${dasherize(token)}-value`;
    const type = parseValueTypeDefinition(payload);
    return {
      type,
      key,
      name: camelize(key),
      get defaultValue() {
        return defaultValueForDefinition(typeDefinition);
      },
      get hasCustomDefaultValue() {
        return parseValueTypeDefault(typeDefinition) !== void 0;
      },
      reader: readers[type],
      writer: writers[type] || writers.default
    };
  }
  var defaultValuesByType = {
    get array() {
      return [];
    },
    boolean: false,
    number: 0,
    get object() {
      return {};
    },
    string: ""
  };
  var readers = {
    array(value) {
      const array = JSON.parse(value);
      if (!Array.isArray(array)) {
        throw new TypeError(`expected value of type "array" but instead got value "${value}" of type "${parseValueTypeDefault(array)}"`);
      }
      return array;
    },
    boolean(value) {
      return !(value == "0" || String(value).toLowerCase() == "false");
    },
    number(value) {
      return Number(value.replace(/_/g, ""));
    },
    object(value) {
      const object = JSON.parse(value);
      if (object === null || typeof object != "object" || Array.isArray(object)) {
        throw new TypeError(`expected value of type "object" but instead got value "${value}" of type "${parseValueTypeDefault(object)}"`);
      }
      return object;
    },
    string(value) {
      return value;
    }
  };
  var writers = {
    default: writeString,
    array: writeJSON,
    object: writeJSON
  };
  function writeJSON(value) {
    return JSON.stringify(value);
  }
  function writeString(value) {
    return `${value}`;
  }
  var Controller = class {
    constructor(context) {
      this.context = context;
    }
    static get shouldLoad() {
      return true;
    }
    static afterLoad(_identifier, _application) {
      return;
    }
    get application() {
      return this.context.application;
    }
    get scope() {
      return this.context.scope;
    }
    get element() {
      return this.scope.element;
    }
    get identifier() {
      return this.scope.identifier;
    }
    get targets() {
      return this.scope.targets;
    }
    get outlets() {
      return this.scope.outlets;
    }
    get classes() {
      return this.scope.classes;
    }
    get data() {
      return this.scope.data;
    }
    initialize() {
    }
    connect() {
    }
    disconnect() {
    }
    dispatch(eventName, { target = this.element, detail = {}, prefix = this.identifier, bubbles = true, cancelable = true } = {}) {
      const type = prefix ? `${prefix}:${eventName}` : eventName;
      const event = new CustomEvent(type, { detail, bubbles, cancelable });
      target.dispatchEvent(event);
      return event;
    }
  };
  Controller.blessings = [
    ClassPropertiesBlessing,
    TargetPropertiesBlessing,
    ValuePropertiesBlessing,
    OutletPropertiesBlessing
  ];
  Controller.targets = [];
  Controller.outlets = [];
  Controller.values = {};

  // app/javascript/controllers/application.js
  var application = Application.start();
  application.warnings = true;
  application.debug = false;
  window.Stimulus = application;

  // app/javascript/controllers/accordion_controller.js
  var accordion_controller_default = class extends Controller {
    connect() {
      $j(this.element).tissAccordion({ displayOpenCloseLinks: false });
    }
  };

  // app/javascript/controllers/aktiviere_menuepunkt_controller.js
  var aktiviere_menuepunkt_controller_default = class extends Controller {
    static values = { activeId: String };
    connect() {
      let activeMenuItem = document.getElementById(`menuItem_${this.activeIdValue}`);
      if (activeMenuItem) {
        activeMenuItem.classList.add("aktiv", "currentPageItem");
      }
    }
  };

  // app/javascript/controllers/aufnahme/kontaktdaten_form_controller.js
  var kontaktdaten_form_controller_default = class extends Controller {
    static targets = ["plzLabel"];
    connect() {
    }
    austriaSelected() {
      $j(this.plzLabelTarget).addClass("required");
    }
    foreignCountrySelected() {
      $j(this.plzLabelTarget).removeClass("required");
    }
  };

  // app/javascript/controllers/aufnahme/portfolio_controller.js
  var portfolio_controller_default = class extends Controller {
    static targets = ["form"];
    static values = { id: String };
    postFormData(event) {
      event.preventDefault();
      let formData = $j(this.formTarget).serializeArray();
      formData.push({ name: "name", value: $j(event.target).attr("name") });
      $j.ajax({
        url: "/aufnahme/aufnahmeverfahren_admin/pdf_upload_ajax/" + this.idValue,
        type: "POST",
        data: formData,
        dataType: "text",
        error: function(xhr, status, fehler) {
        },
        success: function(data) {
          $j("#portfolio-review").html(data);
        }
      });
    }
  };

  // app/javascript/controllers/aufnahme/tucard_controller.js
  var tucard_controller_default = class extends Controller {
    static targets = ["status"];
    connect() {
      this.statusAbfragen(this.data.get("id"));
    }
    statusAbfragen(id) {
      $j.rails.ajax({
        url: "/aufnahme/stab_bachelor_zulassungsantraege/tu_card_status",
        type: "GET",
        dataType: "text",
        data: `id=${id}`,
        success: (data) => {
          $j(this.statusTarget).html(data);
        },
        error: (data) => {
          $j(this.statusTarget).html(`Fehler: ${data.responseText}`);
        }
      });
      $j.unblockUI();
    }
  };

  // app/javascript/controllers/aufnahme/urteil_controller.js
  var urteil_controller_default = class extends Controller {
    static targets = ["urteil", "editLink", "actions"];
    connect() {
      $j(this.actionsTarget).hide();
    }
    editieren(event) {
      event.preventDefault();
      $j(this.urteilTarget).hide();
      $j(this.editLinkTarget).hide();
      $j(this.actionsTarget).show();
    }
    ok(event) {
      this.urteilAendern(event, "ok");
    }
    ungultig(event) {
      this.urteilAendern(event, "ungueltig");
    }
    unlesbar(event) {
      this.urteilAendern(event, "nicht_lesbar");
    }
    urteilAendern(event, urteil) {
      event.preventDefault();
      $j.rails.ajax({
        url: `/aufnahme/stab_bachelor_zulassungsantraege/${this.data.get("zulassung-id")}/dokument/${this.data.get("dok-id")}/${urteil}`,
        type: "POST",
        dataType: "text",
        success: (data) => {
          $j(this.urteilTarget).text(data);
          this.abbrechen(event);
        },
        error: (data) => {
          alert(`Fehler: ${data.responseText}`);
        }
      });
    }
    abbrechen(event) {
      event.preventDefault();
      $j(this.actionsTarget).hide();
      $j(this.urteilTarget).show();
      $j(this.editLinkTarget).show();
    }
  };

  // app/javascript/controllers/aufnahmeverfahren_controller.js
  var aufnahmeverfahren_controller_default = class extends Controller {
    static targets = [
      "fuerAlleStudienrichtungen",
      "studienrichtung",
      "studienspezifisch",
      "studienspezifischContainer",
      "fuerAlleStudien",
      "abschlussNotwendig",
      "auswahlStudienrichtungen",
      "auswahlStudien",
      "kuerzelEb"
    ];
    connect() {
      this.onChangeVerfahrenstyp($j("#aufnahmeverfahren_verfahrenstyp :selected").val());
      this.changeFuerAlleStudienrichtungenDisabledState();
      $j("#aufnahmeverfahren_verfahrenstyp").bind("change", (event) => this.onChangeVerfahrenstyp(event.target.value));
      $j("#aufnahmeverfahren_studientyp").bind("change", (event) => this.onChangeStudientyp(event.target.value));
      $j("#aufnahmeverfahren_abschluss_notwendig").bind("change", (event) => this.onChangeAbschlussNotwendig(event.target.value));
    }
    changeFuerAlleStudienrichtungen() {
      if ($j(this.fuerAlleStudienrichtungenTarget).is(":checked")) {
        this.studienrichtungenVerstecken();
      } else {
        this.studienrichtungenAnzeigen();
      }
      this.changeFuerAlleStudienrichtungenDisabledState();
      this.changeFuerAlleStudien();
    }
    changeStudienspezifisch() {
      if ($j(this.studienspezifischTarget).is(":checked")) {
        $j(this.fuerAlleStudienTarget).prop("checked", true);
        this.studienVerstecken();
        $j(this.studienspezifischContainerTarget).show();
      } else {
        $j(this.studienspezifischContainerTarget).hide();
      }
    }
    changeFuerAlleStudien() {
      if ($j(this.fuerAlleStudienTarget).is(":checked")) {
        this.studienVerstecken();
      } else {
        this.studienLadenUndAnzeigen();
      }
    }
    changeFuerAlleStudienrichtungenDisabledState() {
      if ($j("#aufnahmeverfahren_studientyp").val() === "ausserordentliche") {
        $j("#aufnahmeverfahren_fuer_alle_studienrichtungen").prop("disabled", true);
        $j("#aufnahmeverfahren_fuer_alle_studienrichtungen2").prop("value", 1);
      } else {
        $j("#aufnahmeverfahren_fuer_alle_studienrichtungen").prop("disabled", false);
        $j("#aufnahmeverfahren_fuer_alle_studienrichtungen2").prop("value", 0);
      }
    }
    onChangeStudientyp(studientyp) {
      if (studientyp === "bachelor") {
        $j(this.fuerAlleStudienrichtungenTarget).prop("checked", false);
      } else {
        $j(this.fuerAlleStudienrichtungenTarget).prop("checked", true);
      }
      this.toggleTuAbschlussNotwendig();
      this.changeFuerAlleStudienrichtungen();
      this.changeFuerAlleStudien();
    }
    onChangeVerfahrenstyp(verfahrenstyp) {
      this.toggleInnenauftrag(verfahrenstyp);
      this.toggleTuAbschlussNotwendig();
    }
    toggleVerfuegbarePlaetzteUndVerfahrensende(verfahrenstyp) {
      if (verfahrenstyp === "nachregistrierung") {
        $j("#element_container_for_aufnahmeverfahren_verfuegbare_plaetze").show();
        $j("#element_container_for_aufnahmeverfahren_registrierung_ende label").toggleClass("required", false);
      } else {
        $j("#element_container_for_aufnahmeverfahren_verfuegbare_plaetze").hide();
        $j("#element_container_for_aufnahmeverfahren_registrierung_ende label").toggleClass("required", true);
      }
    }
    toggleTuAbschlussNotwendig() {
      if ($j("#aufnahmeverfahren_verfahrenstyp :selected").val() === "bewerbung" && $j("#aufnahmeverfahren_studientyp").val() === "master") {
        $j("#element_container_for_aufnahmeverfahren_abschluss_notwendig").show();
      } else {
        $j("#element_container_for_aufnahmeverfahren_abschluss_notwendig").hide();
        $j(this.tuAbschlussNotwendigTarget).prop("checked", false);
      }
    }
    studienrichtungenAnzeigen() {
      $j(this.auswahlStudienrichtungenTarget).show();
      $j.rails.ajax({
        method: "POST",
        url: "/aufnahme/aufnahmeverfahren_admin/studienrichtungen_anzeigen",
        data: {
          aufnahmeverfahren_id: this.data.get("id"),
          studientyp: $j("#aufnahmeverfahren_studientyp").val()
        }
      });
    }
    studienrichtungenVerstecken() {
      $j(this.auswahlStudienrichtungenTarget).hide();
    }
    studienspezifischAnzeigen() {
      $j(this.fuerAlleStudienTarget).prop("checked", false);
      this.studienVerstecken();
      $j(this.auswahlStudienspezifischContainerTarget).show();
    }
    studienspezifischVerstecken() {
      $j(this.auswahlStudienspezifischContainerTarget).hide();
    }
    studienLadenUndAnzeigen() {
      $j(this.auswahlStudienTarget).show();
      let data = {
        aufnahmeverfahren_id: this.data.get("id"),
        studientyp: $j("#aufnahmeverfahren_studientyp").val(),
        fuerAlleStudienrichtungen: $j(this.fuerAlleStudienrichtungenTarget).is(":checked")
      };
      if (data.fuerAlleStudienrichtungen !== true) {
        let studienrichtungen = [];
        $j("#studienrichtungen-container input:checked").each(function() {
          studienrichtungen.push($j(this).val());
        });
        data.studienrichtungen = studienrichtungen.join(",");
      }
      $j.rails.ajax({
        method: "POST",
        url: "/aufnahme/aufnahmeverfahren_admin/studien_anzeigen",
        data
      });
    }
    studienVerstecken() {
      $j(this.auswahlStudienTarget).hide();
    }
    toggleInnenauftrag(verfahrenstyp) {
      let innenauftrag_elem = $j("#element_container_for_aufnahmeverfahren_innenauftrag_code");
      let kuerzelEb_elem = $j("#element_container_for_aufnahmeverfahren_kuerzel_eb");
      if (["aufnahmeverfahren", "auswahlverfahren"].includes(verfahrenstyp)) {
        innenauftrag_elem.find("select").attr("disabled", false);
        innenauftrag_elem.show();
        if (verfahrenstyp === "aufnahmeverfahren") {
          kuerzelEb_elem.find("select").attr("disabled", false);
          kuerzelEb_elem.show();
        }
      } else {
        innenauftrag_elem.find("select").attr("disabled", true);
        innenauftrag_elem.hide();
        kuerzelEb_elem.find("select").attr("disabled", true);
        kuerzelEb_elem.hide();
      }
    }
  };

  // app/javascript/controllers/aussendung/filter_controller.js
  var filter_controller_default = class extends Controller {
    static targets = ["container", "filterNameAnzeige", "filterNameInput", "nameAenderungContainer", "bearbeitenButton"];
    get filterId() {
      return this.data.get("filterId");
    }
    get aussendungId() {
      return this.data.get("aussendungId");
    }
    nameAendern(event) {
      $j.post(
        "/messaging_c/aussendung/filter_umbennen",
        {
          id: this.aussendungId,
          filter_id: this.filterId,
          filter_name: $j(this.filterNameInputTarget).val()
        },
        (response) => {
          this.filterName = response["filter_name"];
          $j(this.filterNameAnzeigeTarget).text(this.filterName);
          $j(this.filterNameAnzeigeTarget).show();
          $j(this.bearbeitenButtonTarget).show();
          $j(this.nameAenderungContainerTarget).hide();
        },
        "json"
      ).fail((response) => {
        alert(response.responseJSON["message"]);
      });
    }
    nameAendernAbbrechen(event) {
      $j(this.filterNameAnzeigeTarget).show();
      $j(this.bearbeitenButtonTarget).show();
      $j(this.nameAenderungContainerTarget).hide();
    }
    nameAendernContainerAnzeigen(event) {
      $j(this.filterNameAnzeigeTarget).hide();
      $j(this.bearbeitenButtonTarget).hide();
      $j(this.nameAenderungContainerTarget).show();
    }
    get filterName() {
      return this.data.get("filterName");
    }
    set filterName(filterNameValue) {
      this.data.set("filterName", filterNameValue);
    }
    filterLoeschen(event) {
      const confirmStr = TissI18n.t("js.aussendung.loschen_bestaetigen", { filtername: this.filterName });
      if (!confirm(confirmStr)) {
        return;
      }
      $j.ajax({
        url: "/messaging_c/aussendung/filter_loeschen",
        type: "DELETE",
        dataType: "json",
        data: {
          id: this.aussendungId,
          filter_id: this.filterId
        },
        success: (data) => {
          const event2 = new CustomEvent("anzahlVeraendert", {
            bubbles: true,
            detail: {
              daten: data["daten"]
            }
          });
          this.element.dispatchEvent(event2);
          $j(this.containerTarget).hide("slow", () => {
            $j(this.containerTarget).remove();
          });
        },
        error: function(jqx, ts, et) {
          console.log(jqx);
          console.log(ts);
          console.log(et);
        }
      });
    }
  };

  // app/javascript/controllers/aussendung/waehle_empfaenger_controller.js
  var waehle_empfaenger_controller_default = class extends Controller {
    static targets = [
      "oneFilterContainer",
      "filterAnwendenButtonContainer",
      "filterAnzahlAnzeige",
      "filterContainer",
      "gesamtAnzahlAnzeige",
      "infobox",
      "keinFilterAngelegtHinweis",
      "redirectForm",
      "sqlAnzeige"
    ];
    connect() {
      this.page_refresh = true;
      window.addEventListener("beforeunload", (event) => {
        if (!this.page_refresh) return;
        if (this.isFilterSaved()) return;
        event.preventDefault();
      });
    }
    filterForms() {
      return this.oneFilterContainerTargets.map((c) => {
        return c.querySelector(".filter-form");
      });
    }
    /**
     * Trigger the browser form validations (e.g inputting an invalid number as notendurchschnitt).
     * If the forms are invalid, they shouldn't be serialized and sent to the server.
     *
     * @returns true if the filter forms are valid
     */
    areFormsValid() {
      let valid = true;
      this.filterForms().forEach((form) => {
        valid = valid && form.checkValidity();
        form.reportValidity();
      });
      return valid;
    }
    get aussendungId() {
      return this.data.get("aussendungId");
    }
    neuesFilter(event) {
      const filterTyp = $j(event.target).data("new-filter-type"), filterID = this.aussendungId;
      $j.post(
        "/messaging_c/aussendung/neues_filter",
        {
          id: filterID,
          typ: filterTyp
        },
        (data) => {
          const neuesFilter = $j(data["filter_html"]);
          $j(this.filterContainerTarget).prepend(neuesFilter);
          this.abfrageUndAnzahlAktualisieren(data["daten"]);
          $j(this.filterAnwendenButtonContainerTarget).show();
          $j(this.keinFilterAngelegtHinweisTarget).hide();
        },
        "json"
      );
    }
    isFilterSaved() {
      const elem = this.filterContainerTarget.querySelector(".nicht-gespeichert-hinweis:not(.hidden)");
      return elem === null;
    }
    filterAnwenden(event) {
      if (!this.areFormsValid()) return;
      const baume = this.filterContainerTarget.getElementsByClassName("tiss-jstree-container"), baumSerializierenEvent = new Event("baumSerializieren");
      [...baume].forEach((baum) => {
        baum.dispatchEvent(baumSerializierenEvent);
      });
      const data = [];
      $j.each($j(this.filterContainerTarget).find(".filter-form"), (i, filterForm) => {
        data.push($j(filterForm).serialize());
      });
      $j.post(
        "/messaging_c/aussendung/filter_anwenden",
        {
          id: this.aussendungId,
          form_data: data
        },
        (response) => {
          this.abfrageUndAnzahlAktualisieren(response["daten"]);
          this.hideNotSavedHints();
        },
        "json"
      );
    }
    hideNotSavedHints() {
      const elements = this.filterContainerTarget.getElementsByClassName("nicht-gespeichert-hinweis");
      [...elements].forEach((elem) => {
        elem.classList.add("hidden");
      });
    }
    cancelButtonClicked(e) {
      if (!this.leavingPageConfirm(e)) return;
      const link = e.target.parentElement;
      window.location = link.href;
    }
    weiterButtonClicked(e) {
      if (!this.leavingPageConfirm(e)) return;
      this.redirectFormTarget.submit();
    }
    leavingPageConfirm(e) {
      e.preventDefault();
      if (this.isFilterSaved()) return true;
      const confirmed = confirm(TissI18n.t("js.aussendung.filter_not_saved_confirm"));
      this.page_refresh = !confirmed;
      return confirmed;
    }
    speichereFilter(event) {
      const formular = $j(this.redirectFormTarget);
      var baumSerializierenEvent = new Event("baumSerializieren");
      var baume = document.getElementsByClassName("filter-baum-container");
      var i;
      for (i = 0; i < baume.length; i++) {
        baume[i].dispatchEvent(baumSerializierenEvent);
      }
      $j.each($j(this.filterContainerTarget).find(".filter-form"), (i2, filterForm) => {
        formular.append(
          $j("<input>", {
            type: "hidden",
            name: "filter_formular_data[]",
            value: $j(filterForm).serialize()
          })
        );
      });
      return true;
    }
    abfrageUndAnzahlAktualisieren(daten) {
      if (this.hasSqlAnzeigeTarget) {
        const textFeld = $j(this.sqlAnzeigeTarget).find("#filter_query_query");
        textFeld.val(daten["gesamt_sql"]);
      }
      if (daten["anzahl_filter"] <= 0) {
        $j(this.filterAnwendenButtonContainerTarget).hide();
        $j(this.keinFilterAngelegtHinweisTarget).show();
      } else {
        this.filterAnzahlAnzeigeTargets.forEach((elem) => {
          const anzahlAnzeige = $j(elem), anzahl = daten["einzel_filter_anzahl"][anzahlAnzeige.data("filter-id")];
          anzahlAnzeige.text(anzahl);
        });
      }
      $j(this.gesamtAnzahlAnzeigeTarget).text(daten["gesamt_anzahl"]["gesamt"]);
    }
    anzahlVeraendert(event) {
      this.abfrageUndAnzahlAktualisieren(event.detail.daten);
    }
    anzahlZuruecksetzen() {
      $j(this.gesamtAnzahlAnzeigeTarget).text("---");
    }
  };

  // node_modules/@rails/request.js/src/fetch_response.js
  var FetchResponse2 = class {
    constructor(response) {
      this.response = response;
    }
    get statusCode() {
      return this.response.status;
    }
    get redirected() {
      return this.response.redirected;
    }
    get ok() {
      return this.response.ok;
    }
    get unauthenticated() {
      return this.statusCode === 401;
    }
    get authenticationURL() {
      return this.response.headers.get("WWW-Authenticate");
    }
    get contentType() {
      const contentType = this.response.headers.get("Content-Type") || "";
      return contentType.replace(/;.*$/, "");
    }
    get headers() {
      return this.response.headers;
    }
    get html() {
      if (this.contentType.match(/^(application|text)\/(html|xhtml\+xml)$/)) {
        return this.text;
      }
      return Promise.reject(new Error(`Expected an HTML response but got "${this.contentType}" instead`));
    }
    get json() {
      if (this.contentType.match(/^application\/json/)) {
        return this.responseJson || (this.responseJson = this.response.json());
      }
      return Promise.reject(new Error(`Expected a JSON response but got "${this.contentType}" instead`));
    }
    get text() {
      return this.responseText || (this.responseText = this.response.text());
    }
    get isTurboStream() {
      return this.contentType.match(/^text\/vnd\.turbo-stream\.html/);
    }
    async renderTurboStream() {
      if (this.isTurboStream) {
        if (window.Turbo) {
          window.Turbo.renderStreamMessage(await this.text);
        } else {
          console.warn("You must set `window.Turbo = Turbo` to automatically process Turbo Stream events with request.js");
        }
      } else {
        return Promise.reject(new Error(`Expected a Turbo Stream response but got "${this.contentType}" instead`));
      }
    }
  };

  // node_modules/@rails/request.js/src/request_interceptor.js
  var RequestInterceptor = class {
    static register(interceptor) {
      this.interceptor = interceptor;
    }
    static get() {
      return this.interceptor;
    }
    static reset() {
      this.interceptor = void 0;
    }
  };

  // node_modules/@rails/request.js/src/lib/utils.js
  function getCookie(name) {
    const cookies = document.cookie ? document.cookie.split("; ") : [];
    const prefix = `${encodeURIComponent(name)}=`;
    const cookie = cookies.find((cookie2) => cookie2.startsWith(prefix));
    if (cookie) {
      const value = cookie.split("=").slice(1).join("=");
      if (value) {
        return decodeURIComponent(value);
      }
    }
  }
  function compact(object) {
    const result = {};
    for (const key in object) {
      const value = object[key];
      if (value !== void 0) {
        result[key] = value;
      }
    }
    return result;
  }
  function metaContent(name) {
    const element = document.head.querySelector(`meta[name="${name}"]`);
    return element && element.content;
  }
  function stringEntriesFromFormData(formData) {
    return [...formData].reduce((entries, [name, value]) => {
      return entries.concat(typeof value === "string" ? [[name, value]] : []);
    }, []);
  }
  function mergeEntries(searchParams, entries) {
    for (const [name, value] of entries) {
      if (value instanceof window.File) continue;
      if (searchParams.has(name)) {
        searchParams.delete(name);
        searchParams.set(name, value);
      } else {
        searchParams.append(name, value);
      }
    }
  }

  // node_modules/@rails/request.js/src/fetch_request.js
  var FetchRequest2 = class {
    constructor(method, url, options = {}) {
      this.method = method;
      this.options = options;
      this.originalUrl = url;
    }
    async perform() {
      try {
        const requestInterceptor = RequestInterceptor.get();
        if (requestInterceptor) {
          await requestInterceptor(this);
        }
      } catch (error2) {
        console.error(error2);
      }
      const response = new FetchResponse2(await window.fetch(this.url, this.fetchOptions));
      if (response.unauthenticated && response.authenticationURL) {
        return Promise.reject(window.location.href = response.authenticationURL);
      }
      if (response.ok && response.isTurboStream) {
        response.renderTurboStream();
      }
      return response;
    }
    addHeader(key, value) {
      const headers = this.additionalHeaders;
      headers[key] = value;
      this.options.headers = headers;
    }
    get fetchOptions() {
      return {
        method: this.method.toUpperCase(),
        headers: this.headers,
        body: this.formattedBody,
        signal: this.signal,
        credentials: "same-origin",
        redirect: this.redirect
      };
    }
    get headers() {
      return compact(
        Object.assign(
          {
            "X-Requested-With": "XMLHttpRequest",
            "X-CSRF-Token": this.csrfToken,
            "Content-Type": this.contentType,
            Accept: this.accept
          },
          this.additionalHeaders
        )
      );
    }
    get csrfToken() {
      return getCookie(metaContent("csrf-param")) || metaContent("csrf-token");
    }
    get contentType() {
      if (this.options.contentType) {
        return this.options.contentType;
      } else if (this.body == null || this.body instanceof window.FormData) {
        return void 0;
      } else if (this.body instanceof window.File) {
        return this.body.type;
      }
      return "application/json";
    }
    get accept() {
      switch (this.responseKind) {
        case "html":
          return "text/html, application/xhtml+xml";
        case "turbo-stream":
          return "text/vnd.turbo-stream.html, text/html, application/xhtml+xml";
        case "json":
          return "application/json";
        default:
          return "*/*";
      }
    }
    get body() {
      return this.options.body;
    }
    get query() {
      const originalQuery = (this.originalUrl.split("?")[1] || "").split("#")[0];
      const params = new URLSearchParams(originalQuery);
      let requestQuery = this.options.query;
      if (requestQuery instanceof window.FormData) {
        requestQuery = stringEntriesFromFormData(requestQuery);
      } else if (requestQuery instanceof window.URLSearchParams) {
        requestQuery = requestQuery.entries();
      } else {
        requestQuery = Object.entries(requestQuery || {});
      }
      mergeEntries(params, requestQuery);
      const query = params.toString();
      return query.length > 0 ? `?${query}` : "";
    }
    get url() {
      return this.originalUrl.split("?")[0] + this.query;
    }
    get responseKind() {
      return this.options.responseKind || "html";
    }
    get signal() {
      return this.options.signal;
    }
    get redirect() {
      return this.options.redirect || "follow";
    }
    get additionalHeaders() {
      return this.options.headers || {};
    }
    get formattedBody() {
      const bodyIsAString = Object.prototype.toString.call(this.body) === "[object String]";
      const contentTypeIsJson = this.headers["Content-Type"] === "application/json";
      if (contentTypeIsJson && !bodyIsAString) {
        return JSON.stringify(this.body);
      }
      return this.body;
    }
  };

  // node_modules/@rails/request.js/src/verbs.js
  async function get(url, options) {
    const request = new FetchRequest2("get", url, options);
    return request.perform();
  }
  async function post(url, options) {
    const request = new FetchRequest2("post", url, options);
    return request.perform();
  }
  async function put(url, options) {
    const request = new FetchRequest2("put", url, options);
    return request.perform();
  }
  async function destroy(url, options) {
    const request = new FetchRequest2("delete", url, options);
    return request.perform();
  }

  // app/javascript/helpers/debounce.js
  function debounce(fn, delay = 10) {
    let timeoutId = null;
    return (...args) => {
      const callback = () => fn.apply(this, args);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(callback, delay);
    };
  }

  // app/javascript/helpers/cancel.js
  function cancel(event) {
    event.stopPropagation();
    event.preventDefault();
  }

  // app/javascript/controllers/autocomplete_component_controller.js
  var autocomplete_component_controller_default = class extends Controller {
    static targets = ["input", "results", "resultLoading", "next"];
    static values = { queryUrl: String, selected: Number };
    static classes = ["loading"];
    initialize() {
      this.search = debounce(this.search, 400);
      this.observeNextPageLink();
    }
    connect() {
      this.selectedValue = 0;
      this.element.parentElement.addEventListener("tiss-autocomplete-reset", () => this.reset());
    }
    search = () => {
      if (this.inputTarget.value) {
        this.performSearch(this.inputTarget.value);
      } else {
        this.hideResults();
        this.resultsTarget.innerHTML = "<div></div>";
        this.selectedValue = 0;
      }
    };
    async loadNextPage(event) {
      event?.preventDefault();
      if (this.abortController) {
        return;
      }
      this.abortController = new AbortController();
      const signal = this.abortController.signal;
      this.nextTarget.querySelector("a").style.display = "none";
      this.nextTarget.querySelector("img").style.display = "block";
      try {
        const response = await get(this.nextTarget.querySelector("a").href, { signal });
        this.abortController = null;
        if (response.ok) {
          const body = await response.text;
          const tempWrapper = document.createElement("div");
          tempWrapper.innerHTML = body;
          this.nextTarget.replaceWith(tempWrapper);
          this.observeNextPageLink();
        }
      } catch (e) {
      }
    }
    async observeNextPageLink() {
      if (!this.hasNextTarget) return;
      let nextPageLink = this.nextTarget.querySelector("a");
      if (!nextPageLink) return;
      await this.nextIntersection(nextPageLink, { root: this.resultsTarget.querySelector(".autocomplete-results-content"), rootMargin: "150px" });
      this.loadNextPage();
    }
    nextIntersection(element, options = {}) {
      return new Promise((resolve) => {
        new IntersectionObserver(([entry], observer) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          resolve();
        }, options).observe(element);
      });
    }
    navigate(event) {
      switch (event.key) {
        case "ArrowUp":
          if (this.selectedValue > 1) {
            this.selectResult(this.selectedValue - 1);
          }
          cancel(event);
          break;
        case "ArrowDown":
          if (this.selectedValue < this.totalResults) {
            this.selectResult(this.selectedValue + 1);
          }
          cancel(event);
          break;
        case "Enter":
          cancel(event);
          if (this.selectedValue > 0) {
            this.results[this.selectedValue - 1].querySelector("a").click();
          }
          break;
      }
    }
    async performSearch(query) {
      if (this.abortController) {
        this.abortController.abort();
      }
      this.abortController = new AbortController();
      const signal = this.abortController.signal;
      this.element.classList.add(this.loadingClass);
      try {
        const response = await get(`${this.queryUrlValue}?q=${query}`, { signal });
        this.abortController = null;
        if (response.ok) {
          const body = await response.text;
          this.element.classList.remove(this.loadingClass);
          this.resultsTarget.innerHTML = body;
          this.showResults();
          this.resultsTarget.scrollTop = 0;
          this.selectedValue = 0;
          this.observeNextPageLink();
        } else if (response.unauthenticated) {
          window.location.replace("/admin/authentifizierung?timeout=true&url=" + window.location.pathname);
        }
      } catch (e) {
      }
    }
    get results() {
      return this.resultsTarget.querySelectorAll("li");
    }
    get totalResults() {
      return this.results.length;
    }
    closeWhenEmpty(event) {
      if (event.target.value) return;
      this.hideResults();
    }
    closeWhenOutside(event) {
      if (!this.element.contains(event.target)) this.hideResults();
    }
    openWhenFilled(event) {
      if (event.target.value) this.showResults();
    }
    selectResult(number) {
      this.selectedValue = number;
      let selectedResult = this.results[this.selectedValue - 1];
      this.results.forEach((target) => target.classList.remove("autocomplete-result--selected"));
      selectedResult.classList.add("autocomplete-result--selected");
      selectedResult.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    hideResults() {
      this.resultsTarget.classList.remove("flex");
    }
    showResults() {
      this.resultsTarget.classList.add("flex");
    }
    // Ein Ergebnis wurde angeklickt oder selektiert und die Enter Taste wurde betätigt.
    // Input wird disabled, der display-name des Ergebnisses wird angezeigt und ein CustomEvent wird getriggert.
    openResult(event) {
      event.preventDefault();
      let itemId = event.currentTarget.dataset.id;
      let type = event.currentTarget.dataset.type;
      let displayName = event.currentTarget.dataset.displayName;
      let queryString = this.inputTarget.value;
      this.disableWithSelected(displayName);
      let customEvent = new CustomEvent("tiss-autocomplete-selected", {
        bubbles: true,
        detail: {
          id: itemId,
          type,
          displayName,
          query: queryString
        }
      });
      this.element.parentElement.dispatchEvent(customEvent);
    }
    // Autocomplete-Input disablen und einen Spinner mit dem display-namen des selektierten Ergebnisses anzeigen
    disableWithSelected(displayName) {
      this.hideResults();
      this.inputTarget.style.display = "none";
      this.element.querySelector(".autocomplete-input-icon").style.display = "none";
      this.resultLoadingTarget.querySelector("span").textContent = displayName + " laden...";
      this.element.classList.add(this.loadingClass);
    }
    // Diese Methode wird aufgerufen wenn man auf dem <tiss-suche> Element den CustomEvent 'tiss-autocomplete-reset' feuert.
    reset() {
      this.element.classList.remove(this.loadingClass);
      this.resultLoadingTarget.querySelector("span").textContent = "";
      this.inputTarget.value = "";
      this.inputTarget.style.display = "block";
      this.element.querySelector(".autocomplete-input-icon").style.display = "flex";
      this.inputTarget.focus();
    }
  };

  // app/javascript/controllers/autosubmit_controller.js
  var autosubmit_controller_default = class extends Controller {
    initialize() {
      this.debounced_submit = debounce(this.debounced_submit.bind(this), 400);
    }
    submit() {
      this.element.form.requestSubmit();
    }
    debounced_submit() {
      this.submit();
    }
  };

  // app/javascript/controllers/benutzer_selektor/auswahl_controller.js
  var auswahl_controller_default = class extends Controller {
    static targets = [
      "container",
      "fuerAlleCheckbox",
      "fuerAlleCheckboxStatus",
      "baum",
      "inputElement",
      "auswahlContainer"
    ];
    get parentFormular() {
      return this.application.getControllerForElementAndIdentifier(
        $j(this.element).parents(".formular-container")[0],
        "benutzer-selektor--formular"
      );
    }
    get readonly() {
      return this.data.get("readonly");
    }
    set readonly(readonlyValue) {
      if (this.hasBaumTarget) {
        this.baumTarget.dispatchEvent(new CustomEvent("baumStatusAendern", {
          detail: { status: readonlyValue }
        }));
      } else {
        $j(this.inputElementTargets).attr("disabled", readonlyValue);
      }
      this.data.set("readonly", readonlyValue);
    }
    connect() {
      $j(window).on("load", () => {
        if (this.parentFormular.readonly) {
          this.readonly = true;
        }
      });
    }
    get auswahlTyp() {
      return this.data.get("auswahlTyp");
    }
    get fuerAlle() {
      return this._fuerAlle;
    }
    set fuerAlle(fuerAlle) {
      this._fuerAlle = fuerAlle;
      this.fuerAlleCheckboxStatusTarget.value = this._fuerAlle;
      this.readonly = this._fuerAlle;
      if (this._fuerAlle) {
        $j(this.containerTarget).addClass("auswahl-element-inaktiv");
        $j(this.containerTarget).removeClass("auswahl-element-aktiv");
      } else {
        $j(this.containerTarget).addClass("auswahl-element-aktiv");
        $j(this.containerTarget).removeClass("auswahl-element-inaktiv");
      }
      $j(this.element).trigger("fuerAlleGeandert");
    }
    fuerAlleStatusAendern() {
      this.fuerAlle = !$j(this.fuerAlleCheckboxTarget).is(":checked");
      $j(this.element).trigger("anzahlGeaendert");
    }
  };

  // app/javascript/controllers/benutzer_selektor/benutzer_selektor_controller.js
  var benutzer_selektor_controller_default = class extends Controller {
    static targets = ["anzahlAnzeige", "fromElement"];
    get readonly() {
      return this.data.get("readonly") === "true";
    }
    set readonly(readonlyValue) {
      this.data.set("readonly", readonlyValue);
    }
    get anzahlPersonen() {
      return this.anzahlAnzeigeTarget.textContent;
    }
    set anzahlPersonen(anzahlPersonen) {
      this.anzahlAnzeigeTarget.textContent = anzahlPersonen;
    }
    get controllerPath() {
      return this.data.get("controller-path");
    }
    get fuerId() {
      return this.data.get("fuerId");
    }
    get fuerType() {
      return this.data.get("fuerType");
    }
    get auswahlTypen() {
      return JSON.parse(this.data.get("auswahlTypen"));
    }
    async serialize() {
      await this.alleBauemSerializieren();
    }
    anzahlPersonenZuruecksaetzen() {
      this.anzahlPersonen = "---";
    }
    anzahlAktualisieren() {
      Promise.all(this.alleBauemSerializieren()).then((data) => {
        $j.post(
          `${this.controllerPath}/anzahl_aktualisieren`,
          $j(this.fromElementTarget).serialize(),
          (response) => {
            this.anzahlPersonen = response.anzahl;
          },
          "json"
        );
      });
    }
    enterDeaktivieren(e) {
      if (e.keyCode == 13) {
        e.preventDefault();
        return false;
      }
    }
    alleBauemSerializieren() {
      const baeume = document.getElementsByClassName("tiss-jstree-container");
      const promises = [];
      for (let i = 0; i < baeume.length; i++) {
        promises.push(this.application.getControllerForElementAndIdentifier(baeume[i], "tiss-jstree").serialize());
      }
      return promises;
    }
    neuesFormularAnlegen() {
      $j.post(
        `${this.controllerPath}/neues_benutzer_selektor_formular`,
        {
          fuer_id: this.fuerId,
          fuer_type: this.fuerType,
          auswahl_typen: this.auswahlTypen
        },
        (formularHtml) => {
          const formular = $j(formularHtml);
          formular.hide();
          $j(this.element).find(".formular-liste").append(formular);
          formular.show("slow");
          this.element.dispatchEvent(new Event("change", { bubbles: true }));
        },
        "html"
      );
    }
  };

  // app/javascript/controllers/benutzer_selektor/formular_controller.js
  var formular_controller_default = class extends Controller {
    static targets = [
      "auswahlContainer",
      "toggleButton",
      "loeschenButton",
      "fuerAlleCheckbox",
      "fuerAlleFuerAuswahlCheckbox",
      "fuerAlleAuswahlCheckboxStatus"
    ];
    get formularId() {
      return this.data.get("id");
    }
    get parentFormular() {
      return this._parentFormular;
    }
    set parentFormular(parentFormular) {
      this._parentFormular = parentFormular;
    }
    connect() {
      this.parentFormular = this.application.getControllerForElementAndIdentifier(
        $j(this.element).parents(".benutzer-selektor-container")[0],
        "benutzer-selektor--benutzer-selektor"
      );
      if (this.readonly) {
        $j(this.fuerAlleCheckboxTarget).attr("disabled", "disabled");
        $j(this.fuerAlleFuerAuswahlCheckboxTargets).attr("disabled", "disabled");
        $j(this.fuerAlleAuswahlCheckboxStatusTargets).attr("disabled", "disabled");
        $j(this.loeschenButtonTarget).attr("disabled", "disabled");
      }
    }
    get readonly() {
      return this.parentFormular.readonly;
    }
    formularLoeschen() {
      $j.ajax({
        url: `${this.parentFormular.controllerPath}/formular_entfernen`,
        method: "DELETE",
        dataType: "json",
        data: {
          "formular-id": this.formularId,
          "fuer_id": this.parentFormular.fuerId
        },
        success: (response) => {
          this.element.dispatchEvent(new Event("change", { bubbles: "true" }));
          $j(this.element).fadeOut(300, () => {
            $j(this.element).remove();
          });
        }
      });
    }
    fuerAlleAktualiseren() {
      const fuerAlle = $j(this.fuerAlleCheckboxTarget).is(":checked");
      $j(this.fuerAlleFuerAuswahlCheckboxTargets).prop("checked", !fuerAlle);
      $j(this.fuerAlleFuerAuswahlCheckboxTargets).prop("disabled", fuerAlle);
      $j(this.fuerAlleAuswahlCheckboxStatusTargets).prop("disabled", fuerAlle);
      $j.post(
        `${this.parentFormular.controllerPath}/formular_fuer_alle`,
        {
          "formular-id": this.formularId,
          "fuer-alle": fuerAlle,
          "fuer_id": this.parentFormular.fuerId,
          "fuer_type": this.parentFormular.fuerType
        },
        (data) => {
          this.parentFormular.anzahlPersonen = data.anzahlPersonen;
          if (!data.fuerAlle) {
            data.fuerAlleAuswahlelemente.forEach((auswahlId) => {
              const checboxElem = $j(`.auswahl-element-container[data-benutzer-selektor--auswahl-id=${auswahlId}] .fuer-alle-checkbox`);
              checboxElem.prop("checked", false);
            });
          }
          this.fuerAlleFuerAuswahlCheckboxTargets.forEach((fuerAlleCheckbox) => {
            fuerAlleCheckbox.dispatchEvent(new Event("change"));
          });
        },
        "json"
      );
    }
    toggleFormular() {
      $j(this.toggleButtonTargets).toggle();
      $j(this.auswahlContainerTargets).toggle(400);
    }
  };

  // app/javascript/controllers/brz_schnittstellen_config_controller.js
  var brz_schnittstellen_config_controller_default = class extends Controller {
    updateConfig(event) {
      debugger;
      $j.rails.ajax({
        method: "POST",
        url: "/admin/brz_schnittstellen/config",
        data: {
          name: event.target.name,
          ignore: event.target.checked
        }
      });
    }
  };

  // app/javascript/controllers/brz_schnittstellen_person_link_controller.js
  var brz_schnittstellen_person_link_controller_default = class extends Controller {
    static targets = ["form", "personid"];
    setPerson(event) {
      this.personidTarget.value = event.detail.id;
      let suche = document.querySelector("tiss-search");
      suche.dispatchEvent(new CustomEvent("tiss-autocomplete-reset"));
      this.update();
    }
    async update() {
      let queryUrl = `/admin/brz_schnittstellen?${$j(this.formTarget).serialize()}`;
      $j("#brz_ergebnis").hide("fade", 100, () => {
        this.getBrzResults(queryUrl);
      });
    }
    async getBrzResults(queryUrl) {
      try {
        history.pushState({}, null, queryUrl);
        $j(this.formTarget).find("select").prop("disabled", true);
        $j("tiss-search input").prop("disabled", true);
        $j("#warte_auf_ajax_suchergebnis").show("fade", 200);
        const response = await get(queryUrl);
        if (response.ok) {
          const body = await response.text;
          $j("#brz_ergebnis").html(body);
          $j("#warte_auf_ajax_suchergebnis").hide("fade", 200);
          $j("#brz_ergebnis").show("fade", 200);
          $j(this.formTarget).find(":input").prop("disabled", false);
          $j("tiss-search input").prop("disabled", false);
        } else if (response.unauthenticated) {
          window.location.replace("/admin/authentifizierung?timeout=true&url=" + window.location.pathname);
        }
      } catch (e) {
        j("#brz_ergebnis").html(`Fehler beim Abrufen der Daten. ${e}`);
      }
    }
  };

  // app/javascript/controllers/dropdown_controller.js
  var dropdown_controller_default = class extends Controller {
    static targets = ["menu", "button"];
    toggle() {
      this.menuTarget.hidden = !this.menuTarget.hidden;
      this.buttonTarget.setAttribute("aria-expanded", !this.menuTarget.hidden);
    }
    close(event) {
      if (this.element.contains(event.target)) return;
      this.hide();
    }
    closeOnEscape() {
      this.hide();
      this.buttonTarget.focus();
    }
    hide() {
      this.menuTarget.hidden = true;
      this.buttonTarget.setAttribute("aria-expanded", "false");
    }
  };

  // app/javascript/controllers/dynamische_formularelemente/datum_feld_controller.js
  var datum_feld_controller_default = class extends Controller {
    static targets = ["zeitfeld", "datumfeld", "hiddenInput"];
    connect() {
      this.doppelPunkAutocompleted = false;
      if (this.hasDatumfeldTarget) {
        $j(this.datumfeldTarget).on(
          "select",
          () => {
            this.aktualisiereHiddenInput();
          }
        );
      }
    }
    aktualisiereHiddenInput() {
      this.hiddenInputTarget.value = "";
      if (this.hasDatumfeldTarget) {
        this.hiddenInputTarget.value += this.datumfeldTarget.value;
      }
      if (this.hasDatumfeldTarget && this.hasZeitfeldTarget) {
        this.hiddenInputTarget.value += " ";
      }
      if (this.hasZeitfeldTarget) {
        this.hiddenInputTarget.value += this.zeitfeldTarget.value;
      }
    }
    /* Wenn der User wegclickt wird das Feld so autocompleted, dass die Eingabe eine korrekte Zeit ist. */
    autocomplete() {
      const wertGelesen = this.zeitfeldTarget.value, letzeChar = wertGelesen.charAt(wertGelesen.length - 1);
      if (wertGelesen.length === 0) {
        return;
      }
      switch (wertGelesen.length) {
        case 1:
          this.zeitfeldTarget.value = `0${wertGelesen}:00`;
          break;
        case 2:
          this.zeitfeldTarget.value = `${wertGelesen}:00`;
          break;
        case 3:
          if (letzeChar === ":") {
            this.zeitfeldTarget.value = `${wertGelesen}00`;
          }
          break;
        case 4:
          if (wertGelesen.charAt(1) === ":") {
            this.zeitfeldTarget.value = `0${wertGelesen}`;
          } else if (wertGelesen.charAt(2) === ":") {
            this.zeitfeldTarget.value = `${wertGelesen.slice(0, 2)}:0${letzeChar}`;
          } else if (isFinite(letzeChar)) {
            this.zeitfeldTarget.value = `${wertGelesen.slice(0, 2)}:${wertGelesen.slice(2, 4)}`;
          }
      }
      this.aktualisiereHiddenInput();
    }
    keypress(event) {
      const wertGelesen = this.zeitfeldTarget.value;
      if (this.doppelPunkAutocompleted) {
        this.doppelPunkAutocompleted = false;
        this.zeitfeldTarget.value = wertGelesen.slice(0, -1);
        return;
      }
      if (wertGelesen.length === 0) {
        return;
      }
      const letzeChar = wertGelesen.charAt(wertGelesen.length - 1);
      if (isFinite(letzeChar)) {
        return;
      }
      if (wertGelesen.length === 2 && letzeChar === ":") {
        this.zeitfeldTarget.value = `0${wertGelesen[0]}:`;
      } else if (!(wertGelesen.length === 3 && letzeChar === ":")) {
        this.zeitfeldTarget.value = wertGelesen.slice(0, -1);
      }
    }
    /* Ein Doppelpunkt wird automatisch hinzufügt, wenn 2 Zahlen eigegeben werden. */
    doppelpunktHinzufuegen(event) {
      const wertGelesen = this.zeitfeldTarget.value, key = event.key;
      if (key === "Backspace") {
        return;
      }
      if (wertGelesen.length === 1 && isFinite(key)) {
        this.zeitfeldTarget.value = wertGelesen + key + ":";
        this.doppelPunkAutocompleted = true;
      } else if (wertGelesen.length === 2 && isFinite(key)) {
        this.zeitfeldTarget.value = wertGelesen + ":";
      }
    }
  };

  // app/javascript/controllers/dynamische_formularelemente/exklusiv_oder_inputgruppe_controller.js
  var exklusiv_oder_inputgruppe_controller_default = class extends Controller {
    static targets = ["inputFeld"];
    toggle(event) {
      const selectedRadioElement = $j(event.target), container = selectedRadioElement.closest(".exklusiv-oder-moeglichkeit-container"), warnungErrorContainer = container.find(".warnung-error-container"), inputfelderZumAktivieren = container.find(".exklusiv-oder-input");
      $j(this.inputFeldTargets).prop("readonly", true);
      $j(this.inputFeldTargets).prop("disabled", true);
      inputfelderZumAktivieren.prop("readonly", false);
      inputfelderZumAktivieren.prop("disabled", false);
      $j(this.element).find(".exklusiv-oder-moeglichkeit-container").removeClass("ausgewaehlt");
      $j(this.element).find(".warnung-error-container").hide();
      container.addClass("ausgewaehlt");
      warnungErrorContainer.show();
    }
  };

  // app/javascript/controllers/einausblenden_controller.js
  var einausblenden_controller_default = class extends Controller {
    static targets = [
      "einblendenButton",
      "ausblendenButton",
      "toggleElement"
    ];
    get initialVersteckt() {
      return this.data.get("initialVersteckt") === "true";
    }
    connect() {
      if (this.initialVersteckt) {
        this.ausblenden();
      } else {
        this.einblenden();
      }
    }
    einblenden() {
      $j(this.einblendenButtonTarget).hide();
      $j(this.ausblendenButtonTarget).show();
      if (this.hasToggleElementTarget) {
        $j(this.toggleElementTargets).show();
      }
    }
    ausblenden() {
      $j(this.einblendenButtonTarget).show();
      $j(this.ausblendenButtonTarget).hide();
      if (this.hasToggleElementTarget) {
        $j(this.toggleElementTargets).hide();
      }
    }
  };

  // app/javascript/controllers/einzelzeugnisse_progressbar_controller.js
  var einzelzeugnisse_progressbar_controller_default = class extends Controller {
    // connect() {
    //     this.element.parentElement.addEventListener('tiss-progressbar-before-start', () => $j(".einzelzeugnis_pdf_submit").attr("disabled", true))
    //     this.element.parentElement.addEventListener('tiss-progressbar-after-completion-or-fail', () => $j(".einzelzeugnis_pdf_submit").attr("disabled", false))
    // }
    //
    disableElements() {
      $j(".einzelzeugnis_pdf_submit").attr("disabled", true);
    }
    enableElements() {
      $j(".einzelzeugnis_pdf_submit").attr("disabled", false);
    }
  };

  // node_modules/linkerline/src/LeaderLine.js
  var LeaderLine = (function({ ee = 40 }) {
    var isGecko = navigator.userAgent.includes("Gecko");
    var Z, w, O, M, I, o, t, s, h, u, n, a, e, _, v, l, r, i, E, x, p, c, d, C = "linker-line", b = 1, k = 2, L = 3, A = 4, V = { top: b, right: k, bottom: L, left: A }, P = 1, N = 2, T = 3, W = 4, B = 5, R = { straight: P, arc: N, fluid: T, magnet: W, grid: B }, Y = "behind", f = C + "-defs", y = '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" id="linker-line-defs"><style><![CDATA[.linker-line{position:absolute;overflow:visible!important;pointer-events:none!important;font-size:1em}#linker-line-defs{width:0;height:0;position:absolute;left:0;top:0}.linker-line-line-path{fill:none}.linker-line-mask-bg-rect{fill:white}.linker-line-caps-mask-anchor,.linker-line-caps-mask-marker-shape{fill:black}.linker-line-caps-mask-anchor{stroke:black}.linker-line-caps-mask-line,.linker-line-plugs-face{stroke:rgba(0,0,0,0)}.linker-line-line-mask-shape{stroke:white}.linker-line-line-outline-mask-shape{stroke:black}.linker-line-plug-mask-shape{fill:white;stroke:black}.linker-line-plug-outline-mask-shape{fill:black;stroke:white}.linker-line-areaAnchor{position:absolute;overflow:visible!important}]]></style><defs><circle id="linker-line-disc" cx="0" cy="0" r="5"/><rect id="linker-line-square" x="-5" y="-5" width="10" height="10"/><polygon id="linker-line-arrow1" points="-8,-8 8,0 -8,8 -5,0"/><polygon id="linker-line-arrow2" points="-4,-8 4,0 -4,8 -7,5 -2,0 -7,-5"/><polygon id="linker-line-arrow3" points="-4,-5 8,0 -4,5"/><g id="linker-line-hand"><path style="fill: #fcfcfc" d="M9.19 11.14h4.75c1.38 0 2.49-1.11 2.49-2.49 0-.51-.15-.98-.41-1.37h1.3c1.38 0 2.49-1.11 2.49-2.49s-1.11-2.53-2.49-2.53h1.02c1.38 0 2.49-1.11 2.49-2.49s-1.11-2.49-2.49-2.49h14.96c1.37 0 2.49-1.11 2.49-2.49s-1.11-2.49-2.49-2.49H16.58C16-9.86 14.28-11.14 9.7-11.14c-4.79 0-6.55 3.42-7.87 4.73H-2.14v13.23h3.68C3.29 9.97 5.47 11.14 9.19 11.14L9.19 11.14Z"/><path style="fill: black" d="M13.95 12c1.85 0 3.35-1.5 3.35-3.35 0-.17-.02-.34-.04-.51h.07c1.85 0 3.35-1.5 3.35-3.35 0-.79-.27-1.51-.72-2.08 1.03-.57 1.74-1.67 1.74-2.93 0-.59-.16-1.15-.43-1.63h12.04c1.85 0 3.35-1.5 3.35-3.35 0-1.85-1.5-3.35-3.35-3.35H17.2C16.26-10.93 13.91-12 9.7-12 5.36-12 3.22-9.4 1.94-7.84c0 0-.29.33-.5.57-.63 0-3.58 0-3.58 0C-2.61-7.27-3-6.88-3-6.41v13.23c0 .47.39.86.86.86 0 0 2.48 0 3.2 0C2.9 10.73 5.29 12 9.19 12L13.95 12ZM9.19 10.28c-3.46 0-5.33-1.05-6.9-3.87-.15-.27-.44-.44-.75-.44 0 0-1.81 0-2.82 0V-5.55c1.06 0 3.11 0 3.11 0 .25 0 .44-.06.61-.25l.83-.95c1.23-1.49 2.91-3.53 6.43-3.53 3.45 0 4.9.74 5.57 1.72h-4.3c-.48 0-.86.38-.86.86s.39.86.86.86h22.34c.9 0 1.63.73 1.63 1.63 0 .9-.73 1.63-1.63 1.63H15.83c-.48 0-.86.38-.86.86 0 .47.39.86.86.86h2.52c.9 0 1.63.73 1.63 1.63s-.73 1.63-1.63 1.63h-3.12c-.48 0-.86.38-.86.86 0 .47.39.86.86.86h2.11c.88 0 1.63.76 1.63 1.67 0 .9-.73 1.63-1.63 1.63h-3.2c-.48 0-.86.39-.86.86 0 .47.39.86.86.86h1.36c.05.16.09.34.09.51 0 .9-.73 1.63-1.63 1.63C13.95 10.28 9.19 10.28 9.19 10.28Z"/></g><g id="linker-line-crosshair"><path d="M0-78.97c-43.54 0-78.97 35.43-78.97 78.97 0 43.54 35.43 78.97 78.97 78.97s78.97-35.43 78.97-78.97C78.97-43.54 43.55-78.97 0-78.97ZM76.51-1.21h-9.91v-9.11h-2.43v9.11h-11.45c-.64-28.12-23.38-50.86-51.5-51.5V-64.17h9.11V-66.6h-9.11v-9.91C42.46-75.86 75.86-42.45 76.51-1.21ZM-1.21-30.76h-9.11v2.43h9.11V-4.2c-1.44.42-2.57 1.54-2.98 2.98H-28.33v-9.11h-2.43v9.11H-50.29C-49.65-28-27.99-49.65-1.21-50.29V-30.76ZM-30.76 1.21v9.11h2.43v-9.11H-4.2c.42 1.44 1.54 2.57 2.98 2.98v24.13h-9.11v2.43h9.11v19.53C-27.99 49.65-49.65 28-50.29 1.21H-30.76ZM1.22 30.75h9.11v-2.43h-9.11V4.2c1.44-.42 2.56-1.54 2.98-2.98h24.13v9.11h2.43v-9.11h19.53C49.65 28 28 49.65 1.22 50.29V30.75ZM30.76-1.21v-9.11h-2.43v9.11H4.2c-.42-1.44-1.54-2.56-2.98-2.98V-28.33h9.11v-2.43h-9.11V-50.29C28-49.65 49.65-28 50.29-1.21H30.76ZM-1.21-76.51v9.91h-9.11v2.43h9.11v11.45c-28.12.64-50.86 23.38-51.5 51.5H-64.17v-9.11H-66.6v9.11h-9.91C-75.86-42.45-42.45-75.86-1.21-76.51ZM-76.51 1.21h9.91v9.11h2.43v-9.11h11.45c.64 28.12 23.38 50.86 51.5 51.5v11.45h-9.11v2.43h9.11v9.91C-42.45 75.86-75.86 42.45-76.51 1.21ZM1.22 76.51v-9.91h9.11v-2.43h-9.11v-11.45c28.12-.64 50.86-23.38 51.5-51.5h11.45v9.11h2.43v-9.11h9.91C75.86 42.45 42.45 75.86 1.22 76.51Z"/><path d="M0 83.58-7.1 96 7.1 96Z"/><path d="M0-83.58 7.1-96-7.1-96"/><path d="M83.58 0 96 7.1 96-7.1Z"/><path d="M-83.58 0-96-7.1-96 7.1Z"/></g></defs></svg>', X = ot.plugs = { disc: { elmId: "linker-line-disc", noRotate: true, bBox: { left: -5, top: -5, width: 10, height: 10, right: 5, bottom: 5 }, widthR: 2.5, heightR: 2.5, bCircle: 5, sideLen: 5, backLen: 5, overhead: 0, outlineBase: 1, outlineMax: 4 }, square: { elmId: "linker-line-square", noRotate: true, bBox: { left: -5, top: -5, width: 10, height: 10, right: 5, bottom: 5 }, widthR: 2.5, heightR: 2.5, bCircle: 5, sideLen: 5, backLen: 5, overhead: 0, outlineBase: 1, outlineMax: 4 }, arrow1: { elmId: "linker-line-arrow1", bBox: { left: -8, top: -8, width: 16, height: 16, right: 8, bottom: 8 }, widthR: 4, heightR: 4, bCircle: 8, sideLen: 8, backLen: 8, overhead: 8, outlineBase: 2, outlineMax: 1.5 }, arrow2: { elmId: "linker-line-arrow2", bBox: { left: -7, top: -8, width: 11, height: 16, right: 4, bottom: 8 }, widthR: 2.75, heightR: 4, bCircle: 8, sideLen: 8, backLen: 7, overhead: 4, outlineBase: 1, outlineMax: 1.75 }, arrow3: { elmId: "linker-line-arrow3", bBox: { left: -4, top: -5, width: 12, height: 10, right: 8, bottom: 5 }, widthR: 3, heightR: 2.5, bCircle: 8, sideLen: 5, backLen: 4, overhead: 8, outlineBase: 1, outlineMax: 2.5 }, hand: { elmId: "linker-line-hand", bBox: { left: -3, top: -12, width: 40, height: 24, right: 37, bottom: 12 }, widthR: 10, heightR: 6, bCircle: 37, sideLen: 12, backLen: 3, overhead: 37 }, crosshair: { elmId: "linker-line-crosshair", noRotate: true, bBox: { left: -96, top: -96, width: 192, height: 192, right: 96, bottom: 96 }, widthR: 48, heightR: 48, bCircle: 96, sideLen: 96, backLen: 96, overhead: 0 } }, F = ot.names = { behind: Y, disc: "disc", square: "square", arrow1: "arrow1", arrow2: "arrow2", arrow3: "arrow3", hand: "hand", crosshair: "crosshair" }, q = F, G = [b, k, L, A], D = "auto", Q = { x: "left", y: "top", width: "width", height: "height" }, z = 80, j2 = 4, H = 5, U = 120, K = 8, J = 3.75, $ = 10, te = 0.5522847, ne = 0.25 * Math.PI, m = /^\s*(\-?[\d\.]+)\s*(\%)?\s*$/, ae = "http://www.w3.org/2000/svg", S = "-ms-scroll-limit" in document.documentElement.style && "-ms-ime-align" in document.documentElement.style && !window.navigator.msPointerEnabled, ie = !S && !!document.uniqueID, oe = "MozAppearance" in document.documentElement.style, le = !(S || oe || !window.chrome || !window.CSS), re = !S && !ie && !oe && !le && !window.chrome && "WebkitAppearance" in document.documentElement.style, se = ie || S ? 0.2 : 0.1, ue = { path: T, lineColor: "coral", lineSize: 4, plugSE: [Y, "arrow1"], plugSizeSE: [1, 1], lineOutlineEnabled: false, lineOutlineColor: "indianred", lineOutlineSize: 0.25, plugOutlineEnabledSE: [false, false], plugOutlineSizeSE: [1, 1] }, he = (p = {}.toString, c = {}.hasOwnProperty.toString, d = c.call(Object), function(e2) {
      return e2 && "[object Object]" === p.call(e2) && (!(e2 = Object.getPrototypeOf(e2)) || (e2 = e2.hasOwnProperty("constructor") && e2.constructor) && "function" == typeof e2 && c.call(e2) === d);
    }), pe = Number.isFinite || function(e2) {
      return "number" == typeof e2 && window.isFinite(e2);
    }, g = (_ = { ease: [0.25, 0.1, 0.25, 1], linear: [0, 0, 1, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1] }, v = 1e3 / 60 / 2, l = window.requestAnimationFrame || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame || window.msRequestAnimationFrame || function(e2) {
      setTimeout(e2, v);
    }, r = window.cancelAnimationFrame || window.mozCancelAnimationFrame || window.webkitCancelAnimationFrame || window.msCancelAnimationFrame || function(e2) {
      clearTimeout(e2);
    }, i = Number.isFinite || function(e2) {
      return "number" == typeof e2 && window.isFinite(e2);
    }, E = [], x = 0, { add: function(n2, e2, t2, a2, i2, o2, l2) {
      var r2, s2, u2, h2, p2, c2, d2, f2, y2, m2, S2 = ++x;
      function g2(e3, t3) {
        return { value: n2(t3), timeRatio: e3, outputRatio: t3 };
      }
      if ("string" == typeof i2 && (i2 = _[i2]), n2 = n2 || function() {
      }, t2 < v) r2 = [g2(0, 0), g2(1, 1)];
      else {
        if (s2 = v / t2, r2 = [g2(0, 0)], 0 === i2[0] && 0 === i2[1] && 1 === i2[2] && 1 === i2[3]) for (h2 = s2; h2 <= 1; h2 += s2) r2.push(g2(h2, h2));
        else for (p2 = u2 = (h2 = s2) / 10; p2 <= 1; p2 += u2) d2 = p2, m2 = y2 = f2 = void 0, f2 = (m2 = p2 * p2) * p2, m2 *= 3 * (y2 = 1 - p2), h2 <= (c2 = { x: (d2 = 3 * (y2 * y2) * p2) * i2[0] + m2 * i2[2] + f2, y: d2 * i2[1] + m2 * i2[3] + f2 }).x && (r2.push(g2(c2.x, c2.y)), h2 += s2);
        r2.push(g2(1, 1));
      }
      return E.push(o2 = { animId: S2, frameCallback: e2, duration: t2, count: a2, frames: r2, reverse: !!o2 }), false !== l2 && be(o2, l2), S2;
    }, remove: function(n2) {
      var a2;
      E.some(function(e2, t2) {
        return e2.animId === n2 && (a2 = t2, !(e2.framesStart = null));
      }) && E.splice(a2, 1);
    }, start: function(t2, n2, a2) {
      E.some(function(e2) {
        return e2.animId === t2 && (e2.reverse = !!n2, be(e2, a2), true);
      });
    }, stop: function(t2, n2) {
      var a2;
      return E.some(function(e2) {
        return e2.animId === t2 && (n2 ? null != e2.lastFrame && (a2 = e2.frames[e2.lastFrame].timeRatio) : (a2 = (Date.now() - e2.framesStart) / e2.duration, (a2 = e2.reverse ? 1 - a2 : a2) < 0 ? a2 = 0 : 1 < a2 && (a2 = 1)), !(e2.framesStart = null));
      }), a2;
    }, validTiming: function(t2) {
      return "string" == typeof t2 ? _[t2] : Array.isArray(t2) && [0, 1, 2, 3].every(function(e2) {
        return i(t2[e2]) && 0 <= t2[e2] && t2[e2] <= 1;
      }) ? [t2[0], t2[1], t2[2], t2[3]] : null;
    } }), ce = function(e2, isGecko2) {
      e2.SVGPathElement.prototype.getPathData && e2.SVGPathElement.prototype.setPathData && !isGecko2 || (function() {
        function i2(e3) {
          this._string = e3, this._currentIndex = 0, this._endIndex = this._string.length, this._prevCommand = null, this._skipOptionalSpaces();
        }
        var a2 = { Z: "Z", M: "M", L: "L", C: "C", Q: "Q", A: "A", H: "H", V: "V", S: "S", T: "T", z: "Z", m: "m", l: "l", c: "c", q: "q", a: "a", h: "h", v: "v", s: "s", t: "t" }, o2 = -1 !== e2.navigator.userAgent.indexOf("MSIE ");
        i2.prototype = { parseSegment: function() {
          var e3 = this._string[this._currentIndex], t2 = a2[e3] || null;
          if (null === t2) {
            if (null === this._prevCommand) return null;
            if (null === (t2 = ("+" === e3 || "-" === e3 || "." === e3 || "0" <= e3 && e3 <= "9") && "Z" !== this._prevCommand ? "M" === this._prevCommand ? "L" : "m" === this._prevCommand ? "l" : this._prevCommand : null)) return null;
          } else this._currentIndex += 1;
          var n3 = null, e3 = (this._prevCommand = t2).toUpperCase();
          return "H" === e3 || "V" === e3 ? n3 = [this._parseNumber()] : "M" === e3 || "L" === e3 || "T" === e3 ? n3 = [this._parseNumber(), this._parseNumber()] : "S" === e3 || "Q" === e3 ? n3 = [this._parseNumber(), this._parseNumber(), this._parseNumber(), this._parseNumber()] : "C" === e3 ? n3 = [this._parseNumber(), this._parseNumber(), this._parseNumber(), this._parseNumber(), this._parseNumber(), this._parseNumber()] : "A" === e3 ? n3 = [this._parseNumber(), this._parseNumber(), this._parseNumber(), this._parseArcFlag(), this._parseArcFlag(), this._parseNumber(), this._parseNumber()] : "Z" === e3 && (this._skipOptionalSpaces(), n3 = []), null === n3 || 0 <= n3.indexOf(null) ? null : { type: t2, values: n3 };
        }, hasMoreData: function() {
          return this._currentIndex < this._endIndex;
        }, peekSegmentType: function() {
          var e3 = this._string[this._currentIndex];
          return a2[e3] || null;
        }, initialCommandIsMoveTo: function() {
          if (!this.hasMoreData()) return true;
          var e3 = this.peekSegmentType();
          return "M" === e3 || "m" === e3;
        }, _isCurrentSpace: function() {
          var e3 = this._string[this._currentIndex];
          return e3 <= " " && (" " === e3 || "\n" === e3 || "	" === e3 || "\r" === e3 || "\f" === e3);
        }, _skipOptionalSpaces: function() {
          for (; this._currentIndex < this._endIndex && this._isCurrentSpace(); ) this._currentIndex += 1;
          return this._currentIndex < this._endIndex;
        }, _skipOptionalSpacesOrDelimiter: function() {
          return !(this._currentIndex < this._endIndex && !this._isCurrentSpace() && "," !== this._string[this._currentIndex]) && (this._skipOptionalSpaces() && this._currentIndex < this._endIndex && "," === this._string[this._currentIndex] && (this._currentIndex += 1, this._skipOptionalSpaces()), this._currentIndex < this._endIndex);
        }, _parseNumber: function() {
          var e3 = 0, t2 = 0, n3 = 1, a3 = 0, i3 = 1, o3 = 1, l3 = this._currentIndex;
          if (this._skipOptionalSpaces(), this._currentIndex < this._endIndex && "+" === this._string[this._currentIndex] ? this._currentIndex += 1 : this._currentIndex < this._endIndex && "-" === this._string[this._currentIndex] && (this._currentIndex += 1, i3 = -1), this._currentIndex === this._endIndex || (this._string[this._currentIndex] < "0" || "9" < this._string[this._currentIndex]) && "." !== this._string[this._currentIndex]) return null;
          for (var r3 = this._currentIndex; this._currentIndex < this._endIndex && "0" <= this._string[this._currentIndex] && this._string[this._currentIndex] <= "9"; ) this._currentIndex += 1;
          if (this._currentIndex !== r3) for (var s3 = this._currentIndex - 1, u3 = 1; r3 <= s3; ) t2 += u3 * (this._string[s3] - "0"), --s3, u3 *= 10;
          if (this._currentIndex < this._endIndex && "." === this._string[this._currentIndex]) {
            if (this._currentIndex += 1, this._currentIndex >= this._endIndex || this._string[this._currentIndex] < "0" || "9" < this._string[this._currentIndex]) return null;
            for (; this._currentIndex < this._endIndex && "0" <= this._string[this._currentIndex] && this._string[this._currentIndex] <= "9"; ) n3 *= 10, a3 += (this._string.charAt(this._currentIndex) - "0") / n3, this._currentIndex += 1;
          }
          if (this._currentIndex !== l3 && this._currentIndex + 1 < this._endIndex && ("e" === this._string[this._currentIndex] || "E" === this._string[this._currentIndex]) && "x" !== this._string[this._currentIndex + 1] && "m" !== this._string[this._currentIndex + 1]) {
            if (this._currentIndex += 1, "+" === this._string[this._currentIndex] ? this._currentIndex += 1 : "-" === this._string[this._currentIndex] && (this._currentIndex += 1, o3 = -1), this._currentIndex >= this._endIndex || this._string[this._currentIndex] < "0" || "9" < this._string[this._currentIndex]) return null;
            for (; this._currentIndex < this._endIndex && "0" <= this._string[this._currentIndex] && this._string[this._currentIndex] <= "9"; ) e3 *= 10, e3 += this._string[this._currentIndex] - "0", this._currentIndex += 1;
          }
          var h2 = t2 + a3;
          return h2 *= i3, e3 && (h2 *= Math.pow(10, o3 * e3)), l3 === this._currentIndex ? null : (this._skipOptionalSpacesOrDelimiter(), h2);
        }, _parseArcFlag: function() {
          if (this._currentIndex >= this._endIndex) return null;
          var e3 = null, t2 = this._string[this._currentIndex];
          if (this._currentIndex += 1, "0" === t2) e3 = 0;
          else {
            if ("1" !== t2) return null;
            e3 = 1;
          }
          return this._skipOptionalSpacesOrDelimiter(), e3;
        } };
        function n2(e3) {
          if (!e3 || 0 === e3.length) return [];
          var t2 = new i2(e3), n3 = [];
          if (t2.initialCommandIsMoveTo()) for (; t2.hasMoreData(); ) {
            var a3 = t2.parseSegment();
            if (null === a3) break;
            n3.push(a3);
          }
          return n3;
        }
        function l2(e3) {
          return e3.map(function(e4) {
            return { type: e4.type, values: Array.prototype.slice.call(e4.values) };
          });
        }
        function r2(e3) {
          var u3 = [], h2 = null, p2 = null, c2 = null, d3 = null, f3 = null, y2 = null, m2 = null;
          return e3.forEach(function(e4) {
            var t2, n3, a3, i3, o3, l3, r3, s3;
            "M" === e4.type ? (r3 = e4.values[0], s3 = e4.values[1], u3.push({ type: "M", values: [r3, s3] }), d3 = y2 = r3, f3 = m2 = s3) : "C" === e4.type ? (o3 = e4.values[0], l3 = e4.values[1], t2 = e4.values[2], n3 = e4.values[3], r3 = e4.values[4], s3 = e4.values[5], u3.push({ type: "C", values: [o3, l3, t2, n3, r3, s3] }), p2 = t2, c2 = n3, d3 = r3, f3 = s3) : "L" === e4.type ? (r3 = e4.values[0], s3 = e4.values[1], u3.push({ type: "L", values: [r3, s3] }), d3 = r3, f3 = s3) : "H" === e4.type ? (r3 = e4.values[0], u3.push({ type: "L", values: [r3, f3] }), d3 = r3) : "V" === e4.type ? (s3 = e4.values[0], u3.push({ type: "L", values: [d3, s3] }), f3 = s3) : "S" === e4.type ? (t2 = e4.values[0], n3 = e4.values[1], r3 = e4.values[2], s3 = e4.values[3], i3 = "C" === h2 || "S" === h2 ? (a3 = d3 + (d3 - p2), f3 + (f3 - c2)) : (a3 = d3, f3), u3.push({ type: "C", values: [a3, i3, t2, n3, r3, s3] }), p2 = t2, c2 = n3, d3 = r3, f3 = s3) : "T" === e4.type ? (r3 = e4.values[0], s3 = e4.values[1], l3 = "Q" === h2 || "T" === h2 ? (o3 = d3 + (d3 - p2), f3 + (f3 - c2)) : (o3 = d3, f3), u3.push({ type: "C", values: [a3 = d3 + 2 * (o3 - d3) / 3, i3 = f3 + 2 * (l3 - f3) / 3, r3 + 2 * (o3 - r3) / 3, s3 + 2 * (l3 - s3) / 3, r3, s3] }), p2 = o3, c2 = l3, d3 = r3, f3 = s3) : "Q" === e4.type ? (o3 = e4.values[0], l3 = e4.values[1], r3 = e4.values[2], s3 = e4.values[3], u3.push({ type: "C", values: [a3 = d3 + 2 * (o3 - d3) / 3, i3 = f3 + 2 * (l3 - f3) / 3, r3 + 2 * (o3 - r3) / 3, s3 + 2 * (l3 - s3) / 3, r3, s3] }), p2 = o3, c2 = l3, d3 = r3, f3 = s3) : "A" === e4.type ? (n3 = e4.values[0], a3 = e4.values[1], i3 = e4.values[2], o3 = e4.values[3], l3 = e4.values[4], r3 = e4.values[5], s3 = e4.values[6], 0 === n3 || 0 === a3 ? (u3.push({ type: "C", values: [d3, f3, r3, s3, r3, s3] }), d3 = r3, f3 = s3) : d3 === r3 && f3 === s3 || b2(d3, f3, r3, s3, n3, a3, i3, o3, l3).forEach(function(e5) {
              u3.push({ type: "C", values: e5 }), d3 = r3, f3 = s3;
            })) : "Z" === e4.type && (u3.push(e4), d3 = y2, f3 = m2), h2 = e4.type;
          }), u3;
        }
        var s2 = e2.SVGPathElement.prototype.setAttribute, u2 = e2.SVGPathElement.prototype.removeAttribute, d2 = e2.Symbol ? e2.Symbol() : "__cachedPathData", f2 = e2.Symbol ? e2.Symbol() : "__cachedNormalizedPathData", b2 = function(e3, t2, n3, a3, i3, o3, l3, r3, s3, u3) {
          function h2(e4, t3, n4) {
            return { x: e4 * Math.cos(n4) - t3 * Math.sin(n4), y: e4 * Math.sin(n4) + t3 * Math.cos(n4) };
          }
          var p2 = Math.PI * l3 / 180, c2 = [];
          u3 ? (_2 = u3[0], v2 = u3[1], S2 = u3[2], g2 = u3[3]) : (e3 = (m2 = h2(e3, t2, -p2)).x, t2 = m2.y, 1 < (m2 = (y2 = (e3 - (n3 = (f3 = h2(n3, a3, -p2)).x)) / 2) * y2 / (i3 * i3) + (d3 = (t2 - (a3 = f3.y)) / 2) * d3 / (o3 * o3)) && (i3 *= m2 = Math.sqrt(m2), o3 *= m2), f3 = i3 * i3, m2 = o3 * o3, S2 = (f3 = (r3 === s3 ? -1 : 1) * Math.sqrt(Math.abs((f3 * m2 - f3 * d3 * d3 - m2 * y2 * y2) / (f3 * d3 * d3 + m2 * y2 * y2)))) * i3 * d3 / o3 + (e3 + n3) / 2, g2 = f3 * -o3 * y2 / i3 + (t2 + a3) / 2, _2 = Math.asin(parseFloat(((t2 - g2) / o3).toFixed(9))), v2 = Math.asin(parseFloat(((a3 - g2) / o3).toFixed(9))), e3 < S2 && (_2 = Math.PI - _2), n3 < S2 && (v2 = Math.PI - v2), _2 < 0 && (_2 = 2 * Math.PI + _2), v2 < 0 && (v2 = 2 * Math.PI + v2), s3 && v2 < _2 && (_2 -= 2 * Math.PI), !s3 && _2 < v2 && (v2 -= 2 * Math.PI));
          var d3, f3, y2, m2 = v2 - _2;
          Math.abs(m2) > 120 * Math.PI / 180 && (d3 = v2, f3 = n3, y2 = a3, v2 = s3 && _2 < v2 ? _2 + 120 * Math.PI / 180 * 1 : _2 + 120 * Math.PI / 180 * -1, n3 = S2 + i3 * Math.cos(v2), a3 = g2 + o3 * Math.sin(v2), c2 = b2(n3, a3, f3, y2, i3, o3, l3, 0, s3, [v2, d3, S2, g2]));
          var m2 = v2 - _2, S2 = Math.cos(_2), g2 = Math.sin(_2), _2 = Math.cos(v2), v2 = Math.sin(v2), m2 = Math.tan(m2 / 4), i3 = 4 / 3 * i3 * m2, o3 = 4 / 3 * o3 * m2, m2 = [e3, t2], S2 = [e3 + i3 * g2, t2 - o3 * S2], _2 = [n3 + i3 * v2, a3 - o3 * _2], a3 = [n3, a3];
          if (S2[0] = 2 * m2[0] - S2[0], S2[1] = 2 * m2[1] - S2[1], u3) return [S2, _2, a3].concat(c2);
          var c2 = [S2, _2, a3].concat(c2).join().split(","), E2 = [], x2 = [];
          return c2.forEach(function(e4, t3) {
            t3 % 2 ? x2.push(h2(c2[t3 - 1], c2[t3], p2).y) : x2.push(h2(c2[t3], c2[t3 + 1], p2).x), 6 === x2.length && (E2.push(x2), x2 = []);
          }), E2;
        };
        e2.SVGPathElement.prototype.setAttribute = function(e3, t2) {
          "d" === e3 && (this[d2] = null, this[f2] = null), s2.call(this, e3, t2);
        }, e2.SVGPathElement.prototype.removeAttribute = function(e3, t2) {
          "d" === e3 && (this[d2] = null, this[f2] = null), u2.call(this, e3);
        }, e2.SVGPathElement.prototype.getPathData = function(e3) {
          if (e3 && e3.normalize) {
            if (this[f2]) return l2(this[f2]);
            this[d2] ? t2 = l2(this[d2]) : (t2 = n2(this.getAttribute("d") || ""), this[d2] = l2(t2));
            e3 = r2((s3 = [], c2 = p2 = h2 = u3 = null, t2.forEach(function(e4) {
              var t3, n3, a3, i3, o3, l3, r3 = e4.type;
              "M" === r3 ? (o3 = e4.values[0], l3 = e4.values[1], s3.push({ type: "M", values: [o3, l3] }), u3 = p2 = o3, h2 = c2 = l3) : "m" === r3 ? (o3 = u3 + e4.values[0], l3 = h2 + e4.values[1], s3.push({ type: "M", values: [o3, l3] }), u3 = p2 = o3, h2 = c2 = l3) : "L" === r3 ? (o3 = e4.values[0], l3 = e4.values[1], s3.push({ type: "L", values: [o3, l3] }), u3 = o3, h2 = l3) : "l" === r3 ? (o3 = u3 + e4.values[0], l3 = h2 + e4.values[1], s3.push({ type: "L", values: [o3, l3] }), u3 = o3, h2 = l3) : "C" === r3 ? (t3 = e4.values[0], n3 = e4.values[1], a3 = e4.values[2], i3 = e4.values[3], o3 = e4.values[4], l3 = e4.values[5], s3.push({ type: "C", values: [t3, n3, a3, i3, o3, l3] }), u3 = o3, h2 = l3) : "c" === r3 ? (t3 = u3 + e4.values[0], n3 = h2 + e4.values[1], a3 = u3 + e4.values[2], i3 = h2 + e4.values[3], o3 = u3 + e4.values[4], l3 = h2 + e4.values[5], s3.push({ type: "C", values: [t3, n3, a3, i3, o3, l3] }), u3 = o3, h2 = l3) : "Q" === r3 ? (t3 = e4.values[0], n3 = e4.values[1], o3 = e4.values[2], l3 = e4.values[3], s3.push({ type: "Q", values: [t3, n3, o3, l3] }), u3 = o3, h2 = l3) : "q" === r3 ? (t3 = u3 + e4.values[0], n3 = h2 + e4.values[1], o3 = u3 + e4.values[2], l3 = h2 + e4.values[3], s3.push({ type: "Q", values: [t3, n3, o3, l3] }), u3 = o3, h2 = l3) : "A" === r3 ? (o3 = e4.values[5], l3 = e4.values[6], s3.push({ type: "A", values: [e4.values[0], e4.values[1], e4.values[2], e4.values[3], e4.values[4], o3, l3] }), u3 = o3, h2 = l3) : "a" === r3 ? (o3 = u3 + e4.values[5], l3 = h2 + e4.values[6], s3.push({ type: "A", values: [e4.values[0], e4.values[1], e4.values[2], e4.values[3], e4.values[4], o3, l3] }), u3 = o3, h2 = l3) : "H" === r3 ? (o3 = e4.values[0], s3.push({ type: "H", values: [o3] }), u3 = o3) : "h" === r3 ? (o3 = u3 + e4.values[0], s3.push({ type: "H", values: [o3] }), u3 = o3) : "V" === r3 ? (l3 = e4.values[0], s3.push({ type: "V", values: [l3] }), h2 = l3) : "v" === r3 ? (l3 = h2 + e4.values[0], s3.push({ type: "V", values: [l3] }), h2 = l3) : "S" === r3 ? (a3 = e4.values[0], i3 = e4.values[1], o3 = e4.values[2], l3 = e4.values[3], s3.push({ type: "S", values: [a3, i3, o3, l3] }), u3 = o3, h2 = l3) : "s" === r3 ? (a3 = u3 + e4.values[0], i3 = h2 + e4.values[1], o3 = u3 + e4.values[2], l3 = h2 + e4.values[3], s3.push({ type: "S", values: [a3, i3, o3, l3] }), u3 = o3, h2 = l3) : "T" === r3 ? (o3 = e4.values[0], l3 = e4.values[1], s3.push({ type: "T", values: [o3, l3] }), u3 = o3, h2 = l3) : "t" === r3 ? (o3 = u3 + e4.values[0], l3 = h2 + e4.values[1], s3.push({ type: "T", values: [o3, l3] }), u3 = o3, h2 = l3) : "Z" !== r3 && "z" !== r3 || (s3.push({ type: "Z", values: [] }), u3 = p2, h2 = c2);
            }), s3));
            return this[f2] = l2(e3), e3;
          }
          if (this[d2]) return l2(this[d2]);
          var s3, u3, h2, p2, c2, t2 = n2(this.getAttribute("d") || "");
          return this[d2] = l2(t2), t2;
        }, e2.SVGPathElement.prototype.setPathData = function(e3) {
          if (0 === e3.length) o2 ? this.setAttribute("d", "") : this.removeAttribute("d");
          else {
            for (var t2 = "", n3 = 0, a3 = e3.length; n3 < a3; n3 += 1) {
              var i3 = e3[n3];
              0 < n3 && (t2 += " "), t2 += i3.type, i3.values && 0 < i3.values.length && (t2 += " " + i3.values.join(" "));
            }
            this.setAttribute("d", t2);
          }
        }, e2.SVGRectElement.prototype.getPathData = function(e3) {
          var t2 = this.x.baseVal.value, n3 = this.y.baseVal.value, a3 = this.width.baseVal.value, i3 = this.height.baseVal.value, o3 = (this.hasAttribute("rx") ? this.rx : this.ry).baseVal.value, l3 = (this.hasAttribute("ry") ? this.ry : this.rx).baseVal.value, n3 = (n3 = [{ type: "M", values: [t2 + (o3 = a3 / 2 < o3 ? a3 / 2 : o3), n3] }, { type: "H", values: [t2 + a3 - o3] }, { type: "A", values: [o3, l3 = i3 / 2 < l3 ? i3 / 2 : l3, 0, 0, 1, t2 + a3, n3 + l3] }, { type: "V", values: [n3 + i3 - l3] }, { type: "A", values: [o3, l3, 0, 0, 1, t2 + a3 - o3, n3 + i3] }, { type: "H", values: [t2 + o3] }, { type: "A", values: [o3, l3, 0, 0, 1, t2, n3 + i3 - l3] }, { type: "V", values: [n3 + l3] }, { type: "A", values: [o3, l3, 0, 0, 1, t2 + o3, n3] }, { type: "Z", values: [] }]).filter(function(e4) {
            return "A" !== e4.type || 0 !== e4.values[0] && 0 !== e4.values[1];
          });
          return n3 = e3 && true === e3.normalize ? r2(n3) : n3;
        }, e2.SVGCircleElement.prototype.getPathData = function(e3) {
          var t2 = this.cx.baseVal.value, n3 = this.cy.baseVal.value, a3 = this.r.baseVal.value, n3 = [{ type: "M", values: [t2 + a3, n3] }, { type: "A", values: [a3, a3, 0, 0, 1, t2, n3 + a3] }, { type: "A", values: [a3, a3, 0, 0, 1, t2 - a3, n3] }, { type: "A", values: [a3, a3, 0, 0, 1, t2, n3 - a3] }, { type: "A", values: [a3, a3, 0, 0, 1, t2 + a3, n3] }, { type: "Z", values: [] }];
          return n3 = e3 && true === e3.normalize ? r2(n3) : n3;
        }, e2.SVGEllipseElement.prototype.getPathData = function(e3) {
          var t2 = this.cx.baseVal.value, n3 = this.cy.baseVal.value, a3 = this.rx.baseVal.value, i3 = this.ry.baseVal.value, n3 = [{ type: "M", values: [t2 + a3, n3] }, { type: "A", values: [a3, i3, 0, 0, 1, t2, n3 + i3] }, { type: "A", values: [a3, i3, 0, 0, 1, t2 - a3, n3] }, { type: "A", values: [a3, i3, 0, 0, 1, t2, n3 - i3] }, { type: "A", values: [a3, i3, 0, 0, 1, t2 + a3, n3] }, { type: "Z", values: [] }];
          return n3 = e3 && true === e3.normalize ? r2(n3) : n3;
        }, e2.SVGLineElement.prototype.getPathData = function() {
          return [{ type: "M", values: [this.x1.baseVal.value, this.y1.baseVal.value] }, { type: "L", values: [this.x2.baseVal.value, this.y2.baseVal.value] }];
        }, e2.SVGPolylineElement.prototype.getPathData = function() {
          for (var e3 = [], t2 = 0; t2 < this.points.numberOfItems; t2 += 1) {
            var n3 = this.points.getItem(t2);
            e3.push({ type: 0 === t2 ? "M" : "L", values: [n3.x, n3.y] });
          }
          return e3;
        }, e2.SVGPolygonElement.prototype.getPathData = function() {
          for (var e3 = [], t2 = 0; t2 < this.points.numberOfItems; t2 += 1) {
            var n3 = this.points.getItem(t2);
            e3.push({ type: 0 === t2 ? "M" : "L", values: [n3.x, n3.y] });
          }
          return e3.push({ type: "Z", values: [] }), e3;
        };
      })();
    }, S = (a = {}, Ee.m = n = [function(e2, t2, n2) {
      n2.r(t2);
      var a2 = 500, i2 = [], o2 = window.requestAnimationFrame || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame || window.msRequestAnimationFrame || function(e3) {
        return setTimeout(e3, 1e3 / 60);
      }, l2 = window.cancelAnimationFrame || window.mozCancelAnimationFrame || window.webkitCancelAnimationFrame || window.msCancelAnimationFrame || function(e3) {
        return clearTimeout(e3);
      }, r2 = Date.now(), s2 = void 0;
      function u2() {
        var n3 = void 0, e3 = void 0;
        s2 && (l2.call(window, s2), s2 = null), i2.forEach(function(e4) {
          var t3;
          (t3 = e4.event) && (e4.event = null, e4.listener(t3), n3 = true);
        }), n3 ? (r2 = Date.now(), e3 = true) : Date.now() - r2 < a2 && (e3 = true), e3 && (s2 = o2.call(window, u2));
      }
      function h2(n3) {
        var a3 = -1;
        return i2.some(function(e3, t3) {
          return e3.listener === n3 && (a3 = t3, true);
        }), a3;
      }
      t2.default = { add: function(e3) {
        var t3 = void 0;
        return -1 === h2(e3) ? (i2.push(t3 = { listener: e3 }), function(e4) {
          t3.event = e4, s2 || u2();
        }) : null;
      }, remove: function(e3) {
        -1 < (e3 = h2(e3)) && (i2.splice(e3, 1), !i2.length && s2 && (l2.call(window, s2), s2 = null));
      } };
    }], Ee.c = a, Ee.d = function(e2, t2, n2) {
      Ee.o(e2, t2) || Object.defineProperty(e2, t2, { enumerable: true, get: n2 });
    }, Ee.r = function(e2) {
      "undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(e2, Symbol.toStringTag, { value: "Module" }), Object.defineProperty(e2, "__esModule", { value: true });
    }, Ee.t = function(t2, e2) {
      if (1 & e2 && (t2 = Ee(t2)), 8 & e2) return t2;
      if (4 & e2 && "object" == typeof t2 && t2 && t2.__esModule) return t2;
      var n2 = /* @__PURE__ */ Object.create(null);
      if (Ee.r(n2), Object.defineProperty(n2, "default", { enumerable: true, value: t2 }), 2 & e2 && "string" != typeof t2) for (var a2 in t2) Ee.d(n2, a2, function(e3) {
        return t2[e3];
      }.bind(null, a2));
      return n2;
    }, Ee.n = function(e2) {
      var t2 = e2 && e2.__esModule ? function() {
        return e2.default;
      } : function() {
        return e2;
      };
      return Ee.d(t2, "a", t2), t2;
    }, Ee.o = function(e2, t2) {
      return Object.prototype.hasOwnProperty.call(e2, t2);
    }, Ee.p = "", Ee(Ee.s = 0).default), de = { line_altColor: { iniValue: false }, line_color: {}, line_colorTra: { iniValue: false }, line_strokeWidth: {}, plug_enabled: { iniValue: false }, plug_enabledSE: { hasSE: true, iniValue: false }, plug_plugSE: { hasSE: true, iniValue: Y }, plug_colorSE: { hasSE: true }, plug_colorTraSE: { hasSE: true, iniValue: false }, plug_markerWidthSE: { hasSE: true }, plug_markerHeightSE: { hasSE: true }, lineOutline_enabled: { iniValue: false }, lineOutline_color: {}, lineOutline_colorTra: { iniValue: false }, lineOutline_strokeWidth: {}, lineOutline_inStrokeWidth: {}, plugOutline_enabledSE: { hasSE: true, iniValue: false }, plugOutline_plugSE: { hasSE: true, iniValue: Y }, plugOutline_colorSE: { hasSE: true }, plugOutline_colorTraSE: { hasSE: true, iniValue: false }, plugOutline_strokeWidthSE: { hasSE: true }, plugOutline_inStrokeWidthSE: { hasSE: true }, position_socketXYSE: { hasSE: true, hasProps: true }, position_plugOverheadSE: { hasSE: true }, position_path: {}, position_lineStrokeWidth: {}, position_socketGravitySE: { hasSE: true }, path_pathData: {}, path_edge: { hasProps: true }, viewBox_bBox: { hasProps: true }, viewBox_plugBCircleSE: { hasSE: true }, lineMask_enabled: { iniValue: false }, lineMask_outlineMode: { iniValue: false }, lineMask_x: {}, lineMask_y: {}, lineOutlineMask_x: {}, lineOutlineMask_y: {}, maskBGRect_x: {}, maskBGRect_y: {}, capsMaskAnchor_enabledSE: { hasSE: true, iniValue: false }, capsMaskAnchor_pathDataSE: { hasSE: true }, capsMaskAnchor_strokeWidthSE: { hasSE: true }, capsMaskMarker_enabled: { iniValue: false }, capsMaskMarker_enabledSE: { hasSE: true, iniValue: false }, capsMaskMarker_plugSE: { hasSE: true, iniValue: Y }, capsMaskMarker_markerWidthSE: { hasSE: true }, capsMaskMarker_markerHeightSE: { hasSE: true }, caps_enabled: { iniValue: false }, attach_plugSideLenSE: { hasSE: true }, attach_plugBackLenSE: { hasSE: true } }, fe = { show_on: {}, show_effect: {}, show_animOptions: {}, show_animId: {}, show_inAnim: {} }, ye = "fade", me = [], Se = {}, ge = 0, _e = {}, ve = 0;
    function Ee(e2) {
      if (a[e2]) return a[e2].exports;
      var t2 = a[e2] = { i: e2, l: false, exports: {} };
      return n[e2].call(t2.exports, t2, t2.exports, Ee), t2.l = true, t2.exports;
    }
    function xe() {
      var i2 = Date.now(), o2 = false;
      e && (r.call(window, e), e = null), E.forEach(function(e2) {
        var t2, n2, a2;
        if (e2.framesStart) {
          if ((t2 = i2 - e2.framesStart) >= e2.duration && e2.count && e2.loopsLeft <= 1) return a2 = e2.frames[e2.lastFrame = e2.reverse ? 0 : e2.frames.length - 1], e2.frameCallback(a2.value, true, a2.timeRatio, a2.outputRatio), void (e2.framesStart = null);
          if (t2 > e2.duration) {
            if (n2 = Math.floor(t2 / e2.duration), e2.count) {
              if (n2 >= e2.loopsLeft) return a2 = e2.frames[e2.lastFrame = e2.reverse ? 0 : e2.frames.length - 1], e2.frameCallback(a2.value, true, a2.timeRatio, a2.outputRatio), void (e2.framesStart = null);
              e2.loopsLeft -= n2;
            }
            e2.framesStart += e2.duration * n2, t2 = i2 - e2.framesStart;
          }
          e2.reverse && (t2 = e2.duration - t2), a2 = e2.frames[e2.lastFrame = Math.round(t2 / v)], false !== e2.frameCallback(a2.value, false, a2.timeRatio, a2.outputRatio) ? o2 = true : e2.framesStart = null;
        }
      }), o2 && (e = l.call(window, xe));
    }
    function be(e2, t2) {
      e2.framesStart = Date.now(), null != t2 && (e2.framesStart -= e2.duration * (e2.reverse ? 1 - t2 : t2)), e2.loopsLeft = e2.count, e2.lastFrame = null, xe();
    }
    function ke(t2, n2) {
      var e2, a2;
      return typeof t2 != typeof n2 || (e2 = he(t2) ? "obj" : Array.isArray(t2) ? "array" : "") != (he(n2) ? "obj" : Array.isArray(n2) ? "array" : "") || ("obj" === e2 ? ke(a2 = Object.keys(t2).sort(), Object.keys(n2).sort()) || a2.some(function(e3) {
        return ke(t2[e3], n2[e3]);
      }) : "array" === e2 ? t2.length !== n2.length || t2.some(function(e3, t3) {
        return ke(e3, n2[t3]);
      }) : t2 !== n2);
    }
    function we(n2) {
      return n2 && (he(n2) ? Object.keys(n2).reduce(function(e2, t2) {
        return e2[t2] = we(n2[t2]), e2;
      }, {}) : Array.isArray(n2) ? n2.map(we) : n2);
    }
    function Oe(e2) {
      var t2, n2, a2, i2 = 1, o2 = e2 = (e2 + "").trim();
      function l2(e3) {
        var t3 = 1, e3 = m.exec(e3);
        return e3 && (t3 = parseFloat(e3[1]), e3[2] ? t3 = 0 <= t3 && t3 <= 100 ? t3 / 100 : 1 : (t3 < 0 || 1 < t3) && (t3 = 1)), t3;
      }
      return (t2 = /^(rgba|hsla|hwb|gray|device\-cmyk)\s*\(([\s\S]+)\)$/i.exec(e2)) ? (n2 = t2[1].toLowerCase(), a2 = t2[2].trim().split(/\s*,\s*/), "rgba" === n2 && 4 === a2.length ? (i2 = l2(a2[3]), o2 = "rgb(" + a2.slice(0, 3).join(", ") + ")") : "hsla" === n2 && 4 === a2.length ? (i2 = l2(a2[3]), o2 = "hsl(" + a2.slice(0, 3).join(", ") + ")") : "hwb" === n2 && 4 === a2.length ? (i2 = l2(a2[3]), o2 = "hwb(" + a2.slice(0, 3).join(", ") + ")") : "gray" === n2 && 2 === a2.length ? (i2 = l2(a2[1]), o2 = "gray(" + a2[0] + ")") : "device-cmyk" === n2 && 5 <= a2.length && (i2 = l2(a2[4]), o2 = "device-cmyk(" + a2.slice(0, 4).join(", ") + ")")) : (t2 = /^\#(?:([\da-f]{6})([\da-f]{2})|([\da-f]{3})([\da-f]))$/i.exec(e2)) ? o2 = t2[1] ? (i2 = parseInt(t2[2], 16) / 255, "#" + t2[1]) : (i2 = parseInt(t2[4] + t2[4], 16) / 255, "#" + t2[3]) : "transparent" === e2.toLocaleLowerCase() && (i2 = 0), [i2, o2];
    }
    function Me(e2) {
      return !(!e2 || e2.nodeType !== Node.ELEMENT_NODE || "function" != typeof e2.getBoundingClientRect);
    }
    function Ie(e2, t2) {
      var n2, a2, i2, o2 = {};
      if (!(i2 = e2.ownerDocument)) return console.error("Cannot get document that contains the element."), null;
      if (e2.compareDocumentPosition(i2) & Node.DOCUMENT_POSITION_DISCONNECTED) return console.error("A disconnected element was passed."), null;
      for (a2 in n2 = e2.getBoundingClientRect()) o2[a2] = n2[a2];
      if (!t2) {
        if (!(i2 = i2.defaultView)) return console.error("Cannot get window that contains the element."), null;
        o2.left += i2.pageXOffset, o2.right += i2.pageXOffset, o2.top += i2.pageYOffset, o2.bottom += i2.pageYOffset;
      }
      return o2;
    }
    function Ce(e2, t2) {
      var n2, a2 = [], i2 = e2;
      for (t2 = t2 || window; ; ) {
        if (!(n2 = i2.ownerDocument)) return console.error("Cannot get document that contains the element."), null;
        if (!(n2 = n2.defaultView)) return console.error("Cannot get window that contains the element."), null;
        if (n2 === t2) break;
        if (!(i2 = n2.frameElement)) return console.error("`baseWindow` was not found."), null;
        a2.unshift(i2);
      }
      return a2;
    }
    function Le(e2, t2) {
      var a2 = 0, i2 = 0;
      return (t2 = Ce(e2, t2 = t2 || window)) ? t2.length ? (t2.forEach(function(e3, t3) {
        var n2 = Ie(e3, 0 < t3);
        a2 += n2.left, i2 += n2.top, e3 = (t3 = e3).ownerDocument.defaultView.getComputedStyle(t3, ""), n2 = { left: t3.clientLeft + parseFloat(e3.paddingLeft), top: t3.clientTop + parseFloat(e3.paddingTop) }, a2 += n2.left, i2 += n2.top;
      }), (t2 = Ie(e2, true)).left += a2, t2.right += a2, t2.top += i2, t2.bottom += i2, t2) : Ie(e2) : null;
    }
    function Ae(e2, t2) {
      var n2 = e2.x - t2.x, t2 = e2.y - t2.y;
      return Math.sqrt(n2 * n2 + t2 * t2);
    }
    function Ve(e2, t2, n2) {
      var a2 = t2.x - e2.x, t2 = t2.y - e2.y;
      return { x: e2.x + a2 * n2, y: e2.y + t2 * n2, angle: Math.atan2(t2, a2) / (Math.PI / 180) };
    }
    function Pe(e2, t2, n2) {
      e2 = Math.atan2(e2.y - t2.y, t2.x - e2.x);
      return { x: t2.x + Math.cos(e2) * n2, y: t2.y + Math.sin(e2) * n2 * -1 };
    }
    function Ne(e2, t2, n2, a2, i2) {
      var o2 = i2 * i2, l2 = o2 * i2, r2 = 1 - i2, s2 = r2 * r2, u2 = s2 * r2, h2 = u2 * e2.x + 3 * s2 * i2 * t2.x + 3 * r2 * o2 * n2.x + l2 * a2.x, p2 = u2 * e2.y + 3 * s2 * i2 * t2.y + 3 * r2 * o2 * n2.y + l2 * a2.y, c2 = e2.x + 2 * i2 * (t2.x - e2.x) + o2 * (n2.x - 2 * t2.x + e2.x), u2 = e2.y + 2 * i2 * (t2.y - e2.y) + o2 * (n2.y - 2 * t2.y + e2.y), s2 = t2.x + 2 * i2 * (n2.x - t2.x) + o2 * (a2.x - 2 * n2.x + t2.x), l2 = t2.y + 2 * i2 * (n2.y - t2.y) + o2 * (a2.y - 2 * n2.y + t2.y), o2 = r2 * e2.x + i2 * t2.x, e2 = r2 * e2.y + i2 * t2.y, t2 = r2 * n2.x + i2 * a2.x, i2 = r2 * n2.y + i2 * a2.y, a2 = 90 - 180 * Math.atan2(c2 - s2, u2 - l2) / Math.PI;
      return { x: h2, y: p2, fromP2: { x: c2, y: u2 }, toP1: { x: s2, y: l2 }, fromP1: { x: o2, y: e2 }, toP2: { x: t2, y: i2 }, angle: a2 += 180 < a2 ? -180 : 180 };
    }
    function Te(n2, a2, i2, o2, e2) {
      function l2(e3, t2, n3, a3, i3) {
        return e3 * (e3 * (-3 * t2 + 9 * n3 - 9 * a3 + 3 * i3) + 6 * t2 - 12 * n3 + 6 * a3) - 3 * t2 + 3 * n3;
      }
      var r2, s2, u2 = [0.2491, 0.2491, 0.2335, 0.2335, 0.2032, 0.2032, 0.1601, 0.1601, 0.1069, 0.1069, 0.0472, 0.0472], h2 = 0, p2 = (e2 = null == e2 || 1 < e2 ? 1 : e2 < 0 ? 0 : e2) / 2;
      return [-0.1252, 0.1252, -0.3678, 0.3678, -0.5873, 0.5873, -0.7699, 0.7699, -0.9041, 0.9041, -0.9816, 0.9816].forEach(function(e3, t2) {
        r2 = l2(s2 = p2 * e3 + p2, n2.x, a2.x, i2.x, o2.x), s2 = l2(s2, n2.y, a2.y, i2.y, o2.y), s2 = r2 * r2 + s2 * s2, h2 += u2[t2] * Math.sqrt(s2);
      }), p2 * h2;
    }
    function We(e2, t2, n2, a2, i2) {
      for (var o2, l2 = 0.5, r2 = 1 - l2; o2 = Te(e2, t2, n2, a2, r2), !(Math.abs(o2 - i2) <= 0.01); ) r2 += (o2 < i2 ? 1 : -1) * (l2 /= 2);
      return r2;
    }
    function Be(e2, t2) {
      var n2;
      return e2.forEach(function(e3) {
        e3 = t2 ? e3.map(function(e4) {
          e4 = { x: e4.x, y: e4.y };
          return t2(e4), e4;
        }) : e3;
        (n2 = n2 || [{ type: "M", values: [e3[0].x, e3[0].y] }]).push(e3.length ? 2 === e3.length ? { type: "L", values: [e3[1].x, e3[1].y] } : { type: "C", values: [e3[1].x, e3[1].y, e3[2].x, e3[2].y, e3[3].x, e3[3].y] } : { type: "Z", values: [] });
      }), n2;
    }
    function Re(e2) {
      var t2 = [], n2 = 0;
      return e2.forEach(function(e3) {
        e3 = (2 === e3.length ? Ae : Te).apply(null, e3);
        t2.push(e3), n2 += e3;
      }), { segsLen: t2, lenAll: n2 };
    }
    function Fe(e2, a2) {
      return null == e2 || null == a2 || e2.length !== a2.length || e2.some(function(e3, t2) {
        var n2 = a2[t2];
        return e3.type !== n2.type || e3.values.some(function(e4, t3) {
          return e4 !== n2.values[t3];
        });
      });
    }
    function Ge(e2, t2, n2) {
      e2.events[t2] ? e2.events[t2].indexOf(n2) < 0 && e2.events[t2].push(n2) : e2.events[t2] = [n2];
    }
    function De(e2, t2, n2) {
      var a2;
      e2.events[t2] && -1 < (a2 = e2.events[t2].indexOf(n2)) && e2.events[t2].splice(a2, 1);
    }
    function ze(e2) {
      t && clearTimeout(t), me.push(e2), t = setTimeout(function() {
        me.forEach(function(e3) {
          e3();
        }), me = [];
      }, 0);
    }
    function je(e2, t2) {
      e2.reflowTargets.indexOf(t2) < 0 && e2.reflowTargets.push(t2);
    }
    function He(e2) {
      e2.reflowTargets.forEach(function(e3) {
        var n2;
        n2 = e3, setTimeout(function() {
          var e4 = n2.parentNode, t2 = n2.nextSibling;
          e4.insertBefore(e4.removeChild(n2), t2);
        }, 0);
      }), e2.reflowTargets = [];
    }
    function Ue(e2, t2, n2, a2, i2, o2, l2) {
      var r2;
      "auto-start-reverse" === n2 ? ("boolean" != typeof s && (t2.setAttribute("orient", "auto-start-reverse"), s = t2.orientType.baseVal === SVGMarkerElement.SVG_MARKER_ORIENT_UNKNOWN), s ? t2.setAttribute("orient", n2) : ((r2 = i2.createSVGTransform()).setRotate(180, 0, 0), o2.transform.baseVal.appendItem(r2), t2.setAttribute("orient", "auto"), r2 = true)) : (t2.setAttribute("orient", n2), false === s && o2.transform.baseVal.clear()), t2 = t2.viewBox.baseVal, r2 ? (t2.x = -a2.right, t2.y = -a2.bottom) : (t2.x = a2.left, t2.y = a2.top), t2.width = a2.width, t2.height = a2.height, ie && je(e2, l2);
    }
    function Ze(e2, t2) {
      return { prop: e2 ? "markerEnd" : "markerStart", orient: t2 ? t2.noRotate ? "0" : e2 ? "auto" : "auto-start-reverse" : null };
    }
    function Ye(n2, a2) {
      Object.keys(a2).forEach(function(e2) {
        var t2 = a2[e2];
        n2[e2] = null != t2.iniValue ? t2.hasSE ? [t2.iniValue, t2.iniValue] : t2.iniValue : t2.hasSE ? t2.hasProps ? [{}, {}] : [] : t2.hasProps ? {} : null;
      });
    }
    function Xe(t2, e2, n2, a2, i2) {
      return a2 !== e2[n2] && (e2[n2] = a2, i2 && i2.forEach(function(e3) {
        e3(t2, a2, n2);
      }), true);
    }
    function qe(e2) {
      function t2(e3, t3) {
        return e3 + parseFloat(t3);
      }
      var n2 = e2.document, a2 = e2.getComputedStyle(n2.documentElement, ""), e2 = e2.getComputedStyle(n2.body, ""), n2 = { x: 0, y: 0 };
      return "static" !== e2.position ? (n2.x -= [a2.marginLeft, a2.borderLeftWidth, a2.paddingLeft, e2.marginLeft, e2.borderLeftWidth].reduce(t2, 0), n2.y -= [a2.marginTop, a2.borderTopWidth, a2.paddingTop, e2.marginTop, e2.borderTopWidth].reduce(t2, 0)) : "static" !== a2.position && (n2.x -= [a2.marginLeft, a2.borderLeftWidth].reduce(t2, 0), n2.y -= [a2.marginTop, a2.borderTopWidth].reduce(t2, 0)), n2;
    }
    function Qe(e2) {
      var t2, n2 = e2.document;
      n2.getElementById(f) || (t2 = new e2.DOMParser().parseFromString(y, "image/svg+xml"), n2.body.appendChild(t2.documentElement), ce(e2, isGecko));
    }
    function Ke(l2) {
      let { ee: ee2 } = l2.options;
      var g2, c2, _2, e2, n2, a2, i2, d2, o2, r2, s2, t2, u2, h2, p2 = l2.options, f2 = l2.curStats, y2 = l2.aplStats, v2 = f2.position_socketXYSE, m2 = false;
      function S2(e3, t3) {
        e3 = t3 === b ? { x: e3.left + e3.width / 2, y: e3.top } : t3 === k ? { x: e3.right, y: e3.top + e3.height / 2 } : t3 === L ? { x: e3.left + e3.width / 2, y: e3.bottom } : { x: e3.left, y: e3.top + e3.height / 2 };
        return e3.socketId = t3, e3;
      }
      function E2(e3) {
        return { x: e3.x, y: e3.y };
      }
      if (f2.position_path = p2.path, f2.position_lineStrokeWidth = f2.line_strokeWidth, f2.position_socketGravitySE = g2 = we(p2.socketGravitySE), c2 = [0, 1].map(function(e3) {
        var t3 = p2.anchorSE[e3], n3 = l2.optionIsAttach.anchorSE[e3], a3 = false !== n3 ? _e[t3._id] : null, i3 = false !== n3 && a3.conf.getStrokeWidth ? a3.conf.getStrokeWidth(a3, l2) : 0, o3 = false !== n3 && a3.conf.getBBoxNest ? a3.conf.getBBoxNest(a3, l2, i3) : Le(t3, l2.baseWindow);
        return f2.capsMaskAnchor_pathDataSE[e3] = false !== n3 && a3.conf.getPathData ? a3.conf.getPathData(a3, l2, i3) : (n3 = null != (t3 = o3).right ? t3.right : t3.left + t3.width, a3 = null != t3.bottom ? t3.bottom : t3.top + t3.height, [{ type: "M", values: [t3.left, t3.top] }, { type: "L", values: [n3, t3.top] }, { type: "L", values: [n3, a3] }, { type: "L", values: [t3.left, a3] }, { type: "Z", values: [] }]), f2.capsMaskAnchor_strokeWidthSE[e3] = i3, o3;
      }), i2 = -1, p2.socketSE[0] && p2.socketSE[1] ? (v2[0] = S2(c2[0], p2.socketSE[0]), v2[1] = S2(c2[1], p2.socketSE[1])) : (p2.socketSE[0] || p2.socketSE[1] ? (a2 = p2.socketSE[0] ? (n2 = 0, 1) : (n2 = 1, 0), v2[n2] = S2(c2[n2], p2.socketSE[n2]), (e2 = G.map(function(e3) {
        return S2(c2[a2], e3);
      })).forEach(function(e3) {
        var t3 = Ae(e3, v2[n2]);
        (t3 < i2 || -1 === i2) && (v2[a2] = e3, i2 = t3);
      })) : (e2 = G.map(function(e3) {
        return S2(c2[1], e3);
      }), G.map(function(e3) {
        return S2(c2[0], e3);
      }).forEach(function(n3) {
        e2.forEach(function(e3) {
          var t3 = Ae(n3, e3);
          (t3 < i2 || -1 === i2) && (v2[0] = n3, v2[1] = e3, i2 = t3);
        });
      })), [0, 1].forEach(function(e3) {
        var t3, n3;
        p2.socketSE[e3] || (c2[e3].width || c2[e3].height ? c2[e3].width || v2[e3].socketId !== A && v2[e3].socketId !== k ? c2[e3].height || v2[e3].socketId !== b && v2[e3].socketId !== L || (v2[e3].socketId = 0 <= v2[e3 ? 0 : 1].y - c2[e3].top ? L : b) : v2[e3].socketId = 0 <= v2[e3 ? 0 : 1].x - c2[e3].left ? k : A : (t3 = v2[e3 ? 0 : 1].x - c2[e3].left, n3 = v2[e3 ? 0 : 1].y - c2[e3].top, v2[e3].socketId = Math.abs(t3) >= Math.abs(n3) ? 0 <= t3 ? k : A : 0 <= n3 ? L : b));
      })), f2.position_path !== y2.position_path || f2.position_lineStrokeWidth !== y2.position_lineStrokeWidth || [0, 1].some(function(e3) {
        return f2.position_plugOverheadSE[e3] !== y2.position_plugOverheadSE[e3] || (t3 = v2[e3], n3 = y2.position_socketXYSE[e3], t3.x !== n3.x || t3.y !== n3.y || t3.socketId !== n3.socketId) || (t3 = g2[e3], n3 = y2.position_socketGravitySE[e3], (e3 = null == t3 ? "auto" : Array.isArray(t3) ? "array" : "number") != (null == n3 ? "auto" : Array.isArray(n3) ? "array" : "number") || ("array" == e3 ? t3[0] !== n3[0] || t3[1] !== n3[1] : t3 !== n3));
        var t3, n3;
      })) {
        switch (l2.pathList.baseVal = _2 = [], l2.pathList.animVal = null, f2.position_path) {
          case P:
            _2.push([E2(v2[0]), E2(v2[1])]);
            break;
          case N:
            t2 = "number" == typeof g2[0] && 0 < g2[0] || "number" == typeof g2[1] && 0 < g2[1], u2 = ne * (t2 ? -1 : 1), h2 = Math.atan2(v2[1].y - v2[0].y, v2[1].x - v2[0].x), t2 = u2 - h2, h2 = Math.PI - h2 - u2, u2 = Ae(v2[0], v2[1]) / Math.sqrt(2) * te, t2 = { x: v2[0].x + Math.cos(t2) * u2, y: v2[0].y + Math.sin(t2) * u2 * -1 }, u2 = { x: v2[1].x + Math.cos(h2) * u2, y: v2[1].y + Math.sin(h2) * u2 * -1 }, _2.push([E2(v2[0]), t2, u2, E2(v2[1])]);
            break;
          case T:
          case W:
            o2 = [g2[0], f2.position_path === W ? 0 : g2[1]], r2 = [], s2 = [], v2.forEach(function(e3, t3) {
              var n3, a3 = o2[t3], i3 = Array.isArray(a3) ? { x: a3[0], y: a3[1] } : "number" == typeof a3 ? e3.socketId === b ? { x: 0, y: -a3 } : e3.socketId === k ? { x: a3, y: 0 } : e3.socketId === L ? { x: 0, y: a3 } : { x: -a3, y: 0 } : (n3 = v2[t3 ? 0 : 1], a3 = 0 < (a3 = f2.position_plugOverheadSE[t3]) ? U + (K < a3 ? (a3 - K) * J : 0) : z + (f2.position_lineStrokeWidth > j2 ? (f2.position_lineStrokeWidth - j2) * H : 0), e3.socketId === b ? { x: 0, y: -(i3 = (i3 = (e3.y - n3.y) / 2) < a3 ? a3 : i3) } : e3.socketId === k ? { x: i3 = (i3 = (n3.x - e3.x) / 2) < a3 ? a3 : i3, y: 0 } : e3.socketId === L ? { x: 0, y: i3 = (i3 = (n3.y - e3.y) / 2) < a3 ? a3 : i3 } : { x: -(i3 = (i3 = (e3.x - n3.x) / 2) < a3 ? a3 : i3), y: 0 });
              r2[t3] = e3.x + i3.x, s2[t3] = e3.y + i3.y;
            }), _2.push([E2(v2[0]), { x: r2[0], y: s2[0] }, { x: r2[1], y: s2[1] }, E2(v2[1])]);
            break;
          case B:
            !(function() {
              var n3, i3 = 1, l3 = 2, r3 = 3, o3 = 4, s3 = [[], []], u3 = [];
              function h3(e3) {
                return e3 === i3 ? r3 : e3 === l3 ? o3 : e3 === r3 ? i3 : l3;
              }
              function p3(e3) {
                return e3 === l3 || e3 === o3 ? "x" : "y";
              }
              function c3(e3, t3, n4) {
                var a3 = { x: e3.x, y: e3.y };
                if (n4) {
                  if (n4 === h3(e3.dirId)) throw new Error("Invalid dirId: " + n4);
                  a3.dirId = n4;
                } else a3.dirId = e3.dirId;
                return a3.dirId === i3 ? a3.y -= t3 : a3.dirId === l3 ? a3.x += t3 : a3.dirId === r3 ? a3.y += t3 : a3.x -= t3, a3;
              }
              function d3(e3, t3) {
                return t3.dirId === i3 ? e3.y <= t3.y : t3.dirId === l3 ? e3.x >= t3.x : t3.dirId === r3 ? e3.y >= t3.y : e3.x <= t3.x;
              }
              function f3(e3, t3) {
                return t3.dirId === i3 || t3.dirId === r3 ? e3.x === t3.x : e3.y === t3.y;
              }
              function y3(e3) {
                return e3[0] ? { contain: 0, notContain: 1 } : { contain: 1, notContain: 0 };
              }
              function m3(e3, t3, n4) {
                return Math.abs(t3[n4] - e3[n4]);
              }
              function S3(e3, t3, n4) {
                return "x" === n4 ? e3.x < t3.x ? l3 : o3 : e3.y < t3.y ? r3 : i3;
              }
              for (v2.forEach(function(e3, t3) {
                var n4 = E2(e3), a3 = g2[t3];
                e3 = Array.isArray(a3) ? a3[0] < 0 ? [o3, -a3[0]] : 0 < a3[0] ? [l3, a3[0]] : a3[1] < 0 ? [i3, -a3[1]] : 0 < a3[1] ? [r3, a3[1]] : [e3.socketId, 0] : "number" != typeof a3 ? [e3.socketId, ee2] : 0 <= a3 ? [e3.socketId, a3] : [h3(e3.socketId), -a3], n4.dirId = e3[0], a3 = e3[1], s3[t3].push(n4), u3[t3] = c3(n4, a3);
              }); (function() {
                var e3, t3, a3, i4, n4 = [d3(u3[1], u3[0]), d3(u3[0], u3[1])], o4 = [p3(u3[0].dirId), p3(u3[1].dirId)];
                if (o4[0] === o4[1]) {
                  if (n4[0] && n4[1]) return void (f3(u3[1], u3[0]) || (u3[0][o4[0]] === u3[1][o4[1]] ? (s3[0].push(u3[0]), s3[1].push(u3[1])) : (e3 = u3[0][o4[0]] + (u3[1][o4[1]] - u3[0][o4[0]]) / 2, s3[0].push(c3(u3[0], Math.abs(e3 - u3[0][o4[0]]))), s3[1].push(c3(u3[1], Math.abs(e3 - u3[1][o4[1]]))))));
                  n4[0] !== n4[1] ? (t3 = y3(n4), (a3 = m3(u3[t3.notContain], u3[t3.contain], o4[t3.notContain])) < ee2 && (u3[t3.notContain] = c3(u3[t3.notContain], ee2 - a3)), s3[t3.notContain].push(u3[t3.notContain]), u3[t3.notContain] = c3(u3[t3.notContain], ee2, f3(u3[t3.contain], u3[t3.notContain]) ? "x" === o4[t3.notContain] ? r3 : l3 : S3(u3[t3.notContain], u3[t3.contain], "x" === o4[t3.notContain] ? "y" : "x"))) : (a3 = m3(u3[0], u3[1], "x" === o4[0] ? "y" : "x"), s3.forEach(function(e4, t4) {
                    var n5 = 0 === t4 ? 1 : 0;
                    e4.push(u3[t4]), u3[t4] = c3(u3[t4], ee2, 2 * ee2 <= a3 ? S3(u3[t4], u3[n5], "x" === o4[t4] ? "y" : "x") : "x" === o4[t4] ? r3 : l3);
                  }));
                } else {
                  if (n4[0] && n4[1]) return void (f3(u3[1], u3[0]) ? s3[1].push(u3[1]) : f3(u3[0], u3[1]) ? s3[0].push(u3[0]) : s3[0].push("x" === o4[0] ? { x: u3[1].x, y: u3[0].y } : { x: u3[0].x, y: u3[1].y }));
                  n4[0] !== n4[1] ? (t3 = y3(n4), s3[t3.notContain].push(u3[t3.notContain]), u3[t3.notContain] = c3(u3[t3.notContain], ee2, m3(u3[t3.notContain], u3[t3.contain], o4[t3.contain]) >= ee2 ? S3(u3[t3.notContain], u3[t3.contain], o4[t3.contain]) : u3[t3.contain].dirId)) : (i4 = [{ x: u3[0].x, y: u3[0].y }, { x: u3[1].x, y: u3[1].y }], s3.forEach(function(e4, t4) {
                    var n5 = 0 === t4 ? 1 : 0, a4 = m3(i4[t4], i4[n5], o4[t4]);
                    a4 < ee2 && (u3[t4] = c3(u3[t4], ee2 - a4)), e4.push(u3[t4]), u3[t4] = c3(u3[t4], ee2, S3(u3[t4], u3[n5], o4[n5]));
                  }));
                }
                return 1;
              })(); ) ;
              s3[1].reverse(), s3[0].concat(s3[1]).forEach(function(e3, t3) {
                e3 = { x: e3.x, y: e3.y };
                0 < t3 && _2.push([n3, e3]), n3 = e3;
              });
            })();
        }
        d2 = [], f2.position_plugOverheadSE.forEach(function(e3, t3) {
          var n3, a3, i3, o3, l3, r3, s3, u3, h3, p3 = !t3;
          0 < e3 ? 2 === (n3 = _2[a3 = p3 ? 0 : _2.length - 1]).length ? (d2[a3] = d2[a3] || Ae.apply(null, n3), d2[a3] > $ && (d2[a3] - e3 < $ && (e3 = d2[a3] - $), s3 = Ve(n3[0], n3[1], (p3 ? e3 : d2[a3] - e3) / d2[a3]), _2[a3] = p3 ? [s3, n3[1]] : [n3[0], s3], d2[a3] -= e3)) : (d2[a3] = d2[a3] || Te.apply(null, n3), d2[a3] > $ && (d2[a3] - e3 < $ && (e3 = d2[a3] - $), s3 = Ne(n3[0], n3[1], n3[2], n3[3], We(n3[0], n3[1], n3[2], n3[3], p3 ? e3 : d2[a3] - e3)), o3 = p3 ? (i3 = n3[0], s3.toP1) : (i3 = n3[3], s3.fromP2), l3 = Math.atan2(i3.y - s3.y, s3.x - i3.x), r3 = Ae(s3, o3), s3.x = i3.x + Math.cos(l3) * e3, s3.y = i3.y + Math.sin(l3) * e3 * -1, o3.x = s3.x + Math.cos(l3) * r3, o3.y = s3.y + Math.sin(l3) * r3 * -1, _2[a3] = p3 ? [s3, s3.toP1, s3.toP2, n3[3]] : [n3[0], s3.fromP1, s3.fromP2, s3], d2[a3] = null)) : e3 < 0 && (n3 = _2[a3 = p3 ? 0 : _2.length - 1], s3 = v2[t3].socketId, t3 = -c2[t3]["x" == (u3 = s3 === A || s3 === k ? "x" : "y") ? "width" : "height"], h3 = (e3 = e3 < t3 ? t3 : e3) * (s3 === A || s3 === b ? -1 : 1), 2 === n3.length ? n3[p3 ? 0 : n3.length - 1][u3] += h3 : (p3 ? [0, 1] : [n3.length - 2, n3.length - 1]).forEach(function(e4) {
            n3[e4][u3] += h3;
          }), d2[a3] = null);
        }), y2.position_socketXYSE = we(v2), y2.position_plugOverheadSE = we(f2.position_plugOverheadSE), y2.position_path = f2.position_path, y2.position_lineStrokeWidth = f2.position_lineStrokeWidth, y2.position_socketGravitySE = we(g2), m2 = true, l2.events.apl_position && l2.events.apl_position.forEach(function(e3) {
          e3(l2, _2);
        });
      }
      return m2;
    }
    function Je(t2, n2) {
      n2 !== t2.isShown && (!!n2 != !!t2.isShown && (t2.svg.style.visibility = n2 ? "" : "hidden"), t2.isShown = n2, t2.events && t2.events.svgShow && t2.events.svgShow.forEach(function(e2) {
        e2(t2, n2);
      }));
    }
    function $e(e2, t2) {
      var n2, a2, h2, p2, c2, d2, f2, i2, o2, l2, r2, s2, u2, y2, m2, S2, g2, _2, v2, E2, x2, b2, k2, w2, O2, M2, I2, C2, L2, A2, V2, P2, N2, T2, W2, B2, R2, F2, G2, D2, z2, j3, H2, U2 = {};
      t2.line && (U2.line = (i2 = (n2 = e2).options, a2 = n2.curStats, o2 = n2.events, l2 = false, l2 = Xe(n2, a2, "line_color", i2.lineColor, o2.cur_line_color) || l2, l2 = Xe(n2, a2, "line_colorTra", Oe(a2.line_color)[0] < 1) || l2, l2 = Xe(n2, a2, "line_strokeWidth", i2.lineSize, o2.cur_line_strokeWidth) || l2)), (t2.plug || U2.line) && (U2.plug = (p2 = (h2 = e2).options, c2 = h2.curStats, d2 = h2.events, f2 = false, [0, 1].forEach(function(e3) {
        var t3, n3, a3, i3, o3, l3, r3, s3, u3 = p2.plugSE[e3];
        f2 = Xe(h2, c2.plug_enabledSE, e3, u3 !== Y) || f2, f2 = Xe(h2, c2.plug_plugSE, e3, u3) || f2, f2 = Xe(h2, c2.plug_colorSE, e3, s3 = p2.plugColorSE[e3] || c2.line_color, d2.cur_plug_colorSE) || f2, f2 = Xe(h2, c2.plug_colorTraSE, e3, Oe(s3)[0] < 1) || f2, u3 !== Y && (i3 = n3 = (t3 = X[q[u3]]).widthR * p2.plugSizeSE[e3], o3 = a3 = t3.heightR * p2.plugSizeSE[e3], re && (i3 *= c2.line_strokeWidth, o3 *= c2.line_strokeWidth), f2 = Xe(h2, c2.plug_markerWidthSE, e3, i3) || f2, f2 = Xe(h2, c2.plug_markerHeightSE, e3, o3) || f2, c2.capsMaskMarker_markerWidthSE[e3] = n3, c2.capsMaskMarker_markerHeightSE[e3] = a3), c2.plugOutline_plugSE[e3] = c2.capsMaskMarker_plugSE[e3] = u3, c2.plug_enabledSE[e3] ? (s3 = c2.line_strokeWidth / ue.lineSize * p2.plugSizeSE[e3], c2.position_plugOverheadSE[e3] = t3.overhead * s3, c2.viewBox_plugBCircleSE[e3] = t3.bCircle * s3, l3 = t3.sideLen * s3, r3 = t3.backLen * s3) : (c2.position_plugOverheadSE[e3] = -c2.line_strokeWidth / 2, c2.viewBox_plugBCircleSE[e3] = l3 = r3 = 0), Xe(h2, c2.attach_plugSideLenSE, e3, l3, d2.cur_attach_plugSideLenSE), Xe(h2, c2.attach_plugBackLenSE, e3, r3, d2.cur_attach_plugBackLenSE), c2.capsMaskAnchor_enabledSE[e3] = !c2.plug_enabledSE[e3];
      }), f2 = Xe(h2, c2, "plug_enabled", c2.plug_enabledSE[0] || c2.plug_enabledSE[1]) || f2)), (t2.lineOutline || U2.line) && (U2.lineOutline = (o2 = (i2 = e2).options, l2 = i2.curStats, k2 = false, k2 = Xe(i2, l2, "lineOutline_enabled", o2.lineOutlineEnabled) || k2, k2 = Xe(i2, l2, "lineOutline_color", o2.lineOutlineColor) || k2, k2 = Xe(i2, l2, "lineOutline_colorTra", Oe(l2.lineOutline_color)[0] < 1) || k2, o2 = l2.line_strokeWidth * o2.lineOutlineSize, k2 = Xe(i2, l2, "lineOutline_strokeWidth", l2.line_strokeWidth - 2 * o2) || k2, k2 = Xe(i2, l2, "lineOutline_inStrokeWidth", l2.lineOutline_colorTra ? l2.lineOutline_strokeWidth + 2 * se : l2.line_strokeWidth - o2) || k2)), (t2.plugOutline || U2.line || U2.plug || U2.lineOutline) && (U2.plugOutline = (s2 = (r2 = e2).options, u2 = r2.curStats, y2 = false, [0, 1].forEach(function(e3) {
        var t3 = u2.plugOutline_plugSE[e3], n3 = t3 !== Y ? X[q[t3]] : null;
        y2 = Xe(r2, u2.plugOutline_enabledSE, e3, s2.plugOutlineEnabledSE[e3] && u2.plug_enabled && u2.plug_enabledSE[e3] && !!n3 && !!n3.outlineBase) || y2, y2 = Xe(r2, u2.plugOutline_colorSE, e3, t3 = s2.plugOutlineColorSE[e3] || u2.lineOutline_color) || y2, y2 = Xe(r2, u2.plugOutline_colorTraSE, e3, Oe(t3)[0] < 1) || y2, n3 && n3.outlineBase && ((t3 = s2.plugOutlineSizeSE[e3]) > n3.outlineMax && (t3 = n3.outlineMax), t3 *= 2 * n3.outlineBase, y2 = Xe(r2, u2.plugOutline_strokeWidthSE, e3, t3) || y2, y2 = Xe(r2, u2.plugOutline_inStrokeWidthSE, e3, u2.plugOutline_colorTraSE[e3] ? t3 - se / (u2.line_strokeWidth / ue.lineSize) / s2.plugSizeSE[e3] * 2 : t3 / 2) || y2);
      }), y2)), (t2.faces || U2.line || U2.plug || U2.lineOutline || U2.plugOutline) && (U2.faces = (g2 = (m2 = e2).curStats, _2 = m2.aplStats, v2 = m2.events, E2 = false, !g2.line_altColor && Xe(m2, _2, "line_color", S2 = g2.line_color, v2.apl_line_color) && (m2.lineFace.style.stroke = S2, E2 = true), Xe(m2, _2, "line_strokeWidth", S2 = g2.line_strokeWidth, v2.apl_line_strokeWidth) && (m2.lineShape.style.strokeWidth = S2 + "px", E2 = true, (oe || ie) && (je(m2, m2.lineShape), ie && (je(m2, m2.lineFace), je(m2, m2.lineMaskCaps)))), Xe(m2, _2, "lineOutline_enabled", S2 = g2.lineOutline_enabled, v2.apl_lineOutline_enabled) && (m2.lineOutlineFace.style.display = S2 ? "inline" : "none", E2 = true), g2.lineOutline_enabled && (Xe(m2, _2, "lineOutline_color", S2 = g2.lineOutline_color, v2.apl_lineOutline_color) && (m2.lineOutlineFace.style.stroke = S2, E2 = true), Xe(m2, _2, "lineOutline_strokeWidth", S2 = g2.lineOutline_strokeWidth, v2.apl_lineOutline_strokeWidth) && (m2.lineOutlineMaskShape.style.strokeWidth = S2 + "px", E2 = true, ie && (je(m2, m2.lineOutlineMaskCaps), je(m2, m2.lineOutlineFace))), Xe(m2, _2, "lineOutline_inStrokeWidth", S2 = g2.lineOutline_inStrokeWidth, v2.apl_lineOutline_inStrokeWidth) && (m2.lineMaskShape.style.strokeWidth = S2 + "px", E2 = true, ie && (je(m2, m2.lineOutlineMaskCaps), je(m2, m2.lineOutlineFace)))), Xe(m2, _2, "plug_enabled", S2 = g2.plug_enabled, v2.apl_plug_enabled) && (m2.plugsFace.style.display = S2 ? "inline" : "none", E2 = true), g2.plug_enabled && [0, 1].forEach(function(n3) {
        var e3 = g2.plug_plugSE[n3], t3 = e3 !== Y ? X[q[e3]] : null, a3 = Ze(n3, t3);
        Xe(m2, _2.plug_enabledSE, n3, S2 = g2.plug_enabledSE[n3], v2.apl_plug_enabledSE) && (m2.plugsFace.style[a3.prop] = S2 ? "url(#" + m2.plugMarkerIdSE[n3] + ")" : "none", E2 = true), g2.plug_enabledSE[n3] && (Xe(m2, _2.plug_plugSE, n3, e3, v2.apl_plug_plugSE) && (m2.plugFaceSE[n3].href.baseVal = "#" + t3.elmId, Ue(m2, m2.plugMarkerSE[n3], a3.orient, t3.bBox, m2.svg, m2.plugMarkerShapeSE[n3], m2.plugsFace), E2 = true, oe && je(m2, m2.plugsFace)), Xe(m2, _2.plug_colorSE, n3, S2 = g2.plug_colorSE[n3], v2.apl_plug_colorSE) && (m2.plugFaceSE[n3].style.fill = S2, E2 = true, (le || re || ie) && !g2.line_colorTra && je(m2, ie ? m2.lineMaskCaps : m2.capsMaskLine)), ["markerWidth", "markerHeight"].forEach(function(e4) {
          var t4 = "plug_" + e4 + "SE";
          Xe(m2, _2[t4], n3, S2 = g2[t4][n3], v2["apl_" + t4]) && (m2.plugMarkerSE[n3][e4].baseVal.value = S2, E2 = true);
        }), Xe(m2, _2.plugOutline_enabledSE, n3, S2 = g2.plugOutline_enabledSE[n3], v2.apl_plugOutline_enabledSE) && (S2 ? (m2.plugFaceSE[n3].style.mask = "url(#" + m2.plugMaskIdSE[n3] + ")", m2.plugOutlineFaceSE[n3].style.display = "inline") : (m2.plugFaceSE[n3].style.mask = "none", m2.plugOutlineFaceSE[n3].style.display = "none"), E2 = true), g2.plugOutline_enabledSE[n3] && (Xe(m2, _2.plugOutline_plugSE, n3, e3, v2.apl_plugOutline_plugSE) && (m2.plugOutlineFaceSE[n3].href.baseVal = m2.plugMaskShapeSE[n3].href.baseVal = m2.plugOutlineMaskShapeSE[n3].href.baseVal = "#" + t3.elmId, [m2.plugMaskSE[n3], m2.plugOutlineMaskSE[n3]].forEach(function(e4) {
          e4.x.baseVal.value = t3.bBox.left, e4.y.baseVal.value = t3.bBox.top, e4.width.baseVal.value = t3.bBox.width, e4.height.baseVal.value = t3.bBox.height;
        }), E2 = true), Xe(m2, _2.plugOutline_colorSE, n3, S2 = g2.plugOutline_colorSE[n3], v2.apl_plugOutline_colorSE) && (m2.plugOutlineFaceSE[n3].style.fill = S2, E2 = true, ie && (je(m2, m2.lineMaskCaps), je(m2, m2.lineOutlineMaskCaps))), Xe(m2, _2.plugOutline_strokeWidthSE, n3, S2 = g2.plugOutline_strokeWidthSE[n3], v2.apl_plugOutline_strokeWidthSE) && (m2.plugOutlineMaskShapeSE[n3].style.strokeWidth = S2 + "px", E2 = true), Xe(m2, _2.plugOutline_inStrokeWidthSE, n3, S2 = g2.plugOutline_inStrokeWidthSE[n3], v2.apl_plugOutline_inStrokeWidthSE) && (m2.plugMaskShapeSE[n3].style.strokeWidth = S2 + "px", E2 = true)));
      }), E2)), (t2.position || U2.line || U2.plug) && (U2.position = Ke(e2)), (t2.path || U2.position) && (U2.path = (k2 = (x2 = e2).curStats, I2 = x2.aplStats, M2 = x2.pathList.animVal || x2.pathList.baseVal, w2 = k2.path_edge, C2 = false, M2 && (w2.x1 = w2.x2 = M2[0][0].x, w2.y1 = w2.y2 = M2[0][0].y, k2.path_pathData = b2 = Be(M2, function(e3) {
        e3.x < w2.x1 && (w2.x1 = e3.x), e3.y < w2.y1 && (w2.y1 = e3.y), e3.x > w2.x2 && (w2.x2 = e3.x), e3.y > w2.y2 && (w2.y2 = e3.y);
      }), Fe(b2, I2.path_pathData) && (x2.linePath.setPathData(b2), I2.path_pathData = b2, C2 = true, ie ? (je(x2, x2.plugsFace), je(x2, x2.lineMaskCaps)) : oe && je(x2, x2.linePath), x2.events.apl_path && x2.events.apl_path.forEach(function(e3) {
        e3(x2, b2);
      }))), C2)), U2.viewBox = (M2 = (O2 = e2).curStats, I2 = O2.aplStats, C2 = M2.path_edge, L2 = M2.viewBox_bBox, A2 = I2.viewBox_bBox, V2 = O2.svg.viewBox.baseVal, P2 = O2.svg.style, N2 = false, I2 = Math.max(M2.line_strokeWidth / 2, M2.viewBox_plugBCircleSE[0] || 0, M2.viewBox_plugBCircleSE[1] || 0), T2 = { x1: C2.x1 - I2, y1: C2.y1 - I2, x2: C2.x2 + I2, y2: C2.y2 + I2 }, O2.events.new_edge4viewBox && O2.events.new_edge4viewBox.forEach(function(e3) {
        e3(O2, T2);
      }), L2.x = M2.lineMask_x = M2.lineOutlineMask_x = M2.maskBGRect_x = T2.x1, L2.y = M2.lineMask_y = M2.lineOutlineMask_y = M2.maskBGRect_y = T2.y1, L2.width = T2.x2 - T2.x1, L2.height = T2.y2 - T2.y1, ["x", "y", "width", "height"].forEach(function(e3) {
        var t3;
        (t3 = L2[e3]) !== A2[e3] && (V2[e3] = A2[e3] = t3, P2[Q[e3]] = t3 + ("x" === e3 || "y" === e3 ? O2.bodyOffset[e3] : 0) + "px", N2 = true);
      }), N2), U2.mask = (R2 = (W2 = e2).curStats, F2 = W2.aplStats, G2 = false, R2.plug_enabled ? [0, 1].forEach(function(e3) {
        R2.capsMaskMarker_enabledSE[e3] = R2.plug_enabledSE[e3] && R2.plug_colorTraSE[e3] || R2.plugOutline_enabledSE[e3] && R2.plugOutline_colorTraSE[e3];
      }) : R2.capsMaskMarker_enabledSE[0] = R2.capsMaskMarker_enabledSE[1] = false, R2.capsMaskMarker_enabled = R2.capsMaskMarker_enabledSE[0] || R2.capsMaskMarker_enabledSE[1], R2.lineMask_outlineMode = R2.lineOutline_enabled, R2.caps_enabled = R2.capsMaskMarker_enabled || R2.capsMaskAnchor_enabledSE[0] || R2.capsMaskAnchor_enabledSE[1], R2.lineMask_enabled = R2.caps_enabled || R2.lineMask_outlineMode, (R2.lineMask_enabled && !R2.lineMask_outlineMode || R2.lineOutline_enabled) && ["x", "y"].forEach(function(e3) {
        var t3 = "maskBGRect_" + e3;
        Xe(W2, F2, t3, B2 = R2[t3]) && (W2.maskBGRect[e3].baseVal.value = B2, G2 = true);
      }), Xe(W2, F2, "lineMask_enabled", B2 = R2.lineMask_enabled) && (W2.lineFace.style.mask = B2 ? "url(#" + W2.lineMaskId + ")" : "none", G2 = true, re && je(W2, W2.lineMask)), R2.lineMask_enabled && (Xe(W2, F2, "lineMask_outlineMode", B2 = R2.lineMask_outlineMode) && (B2 ? (W2.lineMaskBG.style.display = "none", W2.lineMaskShape.style.display = "inline") : (W2.lineMaskBG.style.display = "inline", W2.lineMaskShape.style.display = "none"), G2 = true), ["x", "y"].forEach(function(e3) {
        var t3 = "lineMask_" + e3;
        Xe(W2, F2, t3, B2 = R2[t3]) && (W2.lineMask[e3].baseVal.value = B2, G2 = true);
      }), Xe(W2, F2, "caps_enabled", B2 = R2.caps_enabled) && (W2.lineMaskCaps.style.display = W2.lineOutlineMaskCaps.style.display = B2 ? "inline" : "none", G2 = true, re && je(W2, W2.capsMaskLine)), R2.caps_enabled && ([0, 1].forEach(function(e3) {
        var t3;
        Xe(W2, F2.capsMaskAnchor_enabledSE, e3, B2 = R2.capsMaskAnchor_enabledSE[e3]) && (W2.capsMaskAnchorSE[e3].style.display = B2 ? "inline" : "none", G2 = true, re && je(W2, W2.lineMask)), R2.capsMaskAnchor_enabledSE[e3] && (Fe(t3 = R2.capsMaskAnchor_pathDataSE[e3], F2.capsMaskAnchor_pathDataSE[e3]) && (W2.capsMaskAnchorSE[e3].setPathData(t3), F2.capsMaskAnchor_pathDataSE[e3] = t3, G2 = true), Xe(W2, F2.capsMaskAnchor_strokeWidthSE, e3, B2 = R2.capsMaskAnchor_strokeWidthSE[e3]) && (W2.capsMaskAnchorSE[e3].style.strokeWidth = B2 + "px", G2 = true));
      }), Xe(W2, F2, "capsMaskMarker_enabled", B2 = R2.capsMaskMarker_enabled) && (W2.capsMaskLine.style.display = B2 ? "inline" : "none", G2 = true), R2.capsMaskMarker_enabled && [0, 1].forEach(function(n3) {
        var e3 = R2.capsMaskMarker_plugSE[n3], t3 = e3 !== Y ? X[q[e3]] : null, a3 = Ze(n3, t3);
        Xe(W2, F2.capsMaskMarker_enabledSE, n3, B2 = R2.capsMaskMarker_enabledSE[n3]) && (W2.capsMaskLine.style[a3.prop] = B2 ? "url(#" + W2.lineMaskMarkerIdSE[n3] + ")" : "none", G2 = true), R2.capsMaskMarker_enabledSE[n3] && (Xe(W2, F2.capsMaskMarker_plugSE, n3, e3) && (W2.capsMaskMarkerShapeSE[n3].href.baseVal = "#" + t3.elmId, Ue(W2, W2.capsMaskMarkerSE[n3], a3.orient, t3.bBox, W2.svg, W2.capsMaskMarkerShapeSE[n3], W2.capsMaskLine), G2 = true, oe && (je(W2, W2.capsMaskLine), je(W2, W2.lineFace))), ["markerWidth", "markerHeight"].forEach(function(e4) {
          var t4 = "capsMaskMarker_" + e4 + "SE";
          Xe(W2, F2[t4], n3, B2 = R2[t4][n3]) && (W2.capsMaskMarkerSE[n3][e4].baseVal.value = B2, G2 = true);
        }));
      }))), R2.lineOutline_enabled && ["x", "y"].forEach(function(e3) {
        var t3 = "lineOutlineMask_" + e3;
        Xe(W2, F2, t3, B2 = R2[t3]) && (W2.lineOutlineMask[e3].baseVal.value = B2, G2 = true);
      }), G2), t2.effect && (j3 = (D2 = e2).curStats, H2 = D2.aplStats, Object.keys(Z).forEach(function(e3) {
        var t3 = Z[e3], n3 = e3 + "_enabled", a3 = e3 + "_options", e3 = j3[a3];
        Xe(D2, H2, n3, z2 = j3[n3]) ? (z2 && (H2[a3] = we(e3)), t3[z2 ? "init" : "remove"](D2)) : z2 && ke(e3, H2[a3]) && (t3.remove(D2), H2[n3] = true, H2[a3] = we(e3), t3.init(D2));
      })), (le || re) && U2.line && !U2.path && je(e2, e2.lineShape), le && U2.plug && !U2.line && je(e2, e2.plugsFace), He(e2);
    }
    function et(e2, t2) {
      return { duration: (pe(e2.duration) && 0 < e2.duration ? e2 : t2).duration, timing: g.validTiming(e2.timing) ? e2.timing : we(t2.timing) };
    }
    function tt(e2, t2, n2, a2) {
      var i2 = e2.curStats, o2 = e2.aplStats, l2 = {};
      function r2() {
        ["show_on", "show_effect", "show_animOptions"].forEach(function(e3) {
          o2[e3] = i2[e3];
        });
      }
      i2.show_on = t2, n2 && w[n2] && (i2.show_effect = n2, i2.show_animOptions = et(he(a2) ? a2 : {}, w[n2].defaultAnimOptions)), l2.show_on = i2.show_on !== o2.show_on, l2.show_effect = i2.show_effect !== o2.show_effect, l2.show_animOptions = ke(i2.show_animOptions, o2.show_animOptions), l2.show_effect || l2.show_animOptions ? i2.show_inAnim ? (n2 = l2.show_effect ? w[o2.show_effect].stop(e2, true, true) : w[o2.show_effect].stop(e2), r2(), w[o2.show_effect].init(e2, n2)) : l2.show_on && (o2.show_effect && l2.show_effect && w[o2.show_effect].stop(e2, true, true), r2(), w[o2.show_effect].init(e2)) : l2.show_on && (r2(), w[o2.show_effect].start(e2));
    }
    function nt(e2, t2, n2) {
      n2 = { props: e2, optionName: n2 };
      return e2.attachments.indexOf(t2) < 0 && (!t2.conf.bind || t2.conf.bind(t2, n2)) && (e2.attachments.push(t2), t2.boundTargets.push(n2), 1);
    }
    function at(n2, a2, e2) {
      var i2 = n2.attachments.indexOf(a2);
      -1 < i2 && n2.attachments.splice(i2, 1), a2.boundTargets.some(function(e3, t2) {
        return e3.props === n2 && (a2.conf.unbind && a2.conf.unbind(a2, e3), i2 = t2, true);
      }) && (a2.boundTargets.splice(i2, 1), e2 || ze(function() {
        a2.boundTargets.length || o(a2);
      }));
    }
    function it(s2, u2) {
      var i2, n2, e2, t2, a2, o2, l2, r2, h2, p2, c2, d2, f2, y2, m2, S2 = s2.options, g2 = {};
      function _2(e3, t3, n3, a3, i3) {
        var o3 = {};
        return n3 ? null != a3 ? (o3.container = e3[n3], o3.key = a3) : (o3.container = e3, o3.key = n3) : (o3.container = e3, o3.key = t3), o3.default = i3, o3.acceptsAuto = null == o3.default, o3;
      }
      function v2(e3, t3, n3, a3, i3, o3, l3) {
        var r3, s3, u3, l3 = _2(e3, n3, i3, o3, l3);
        return null != t3[n3] && (s3 = (t3[n3] + "").toLowerCase()) && (l3.acceptsAuto && s3 === D || (u3 = a3[s3])) && u3 !== l3.container[l3.key] && (l3.container[l3.key] = u3, r3 = true), null != l3.container[l3.key] || l3.acceptsAuto || (l3.container[l3.key] = l3.default, r3 = true), r3;
      }
      function E2(e3, t3, n3, a3, i3, o3, l3, r3, s3) {
        var u3, h3, p3, c3, l3 = _2(e3, n3, i3, o3, l3);
        if (!a3) {
          if (null == l3.default) throw new Error("Invalid `type`: " + n3);
          a3 = typeof l3.default;
        }
        return null != t3[n3] && (l3.acceptsAuto && (t3[n3] + "").toLowerCase() === D || (p3 = h3 = t3[n3], ("number" === (c3 = a3) ? pe(p3) : typeof p3 === c3) && (h3 = s3 && "string" === a3 && h3 ? h3.trim() : h3, 1) && (!r3 || r3(h3)))) && h3 !== l3.container[l3.key] && (l3.container[l3.key] = h3, u3 = true), null != l3.container[l3.key] || l3.acceptsAuto || (l3.container[l3.key] = l3.default, u3 = true), u3;
      }
      if (u2 = u2 || {}, ["start", "end"].forEach(function(e3, t3) {
        var n3 = u2[e3], a3 = false;
        if (n3 && (Me(n3) || (a3 = I(n3, "anchor"))) && n3 !== S2.anchorSE[t3]) {
          if (false !== s2.optionIsAttach.anchorSE[t3] && at(s2, _e[S2.anchorSE[t3]._id]), a3 && !nt(s2, _e[n3._id], e3)) throw new Error("Can't bind attachment");
          S2.anchorSE[t3] = n3, s2.optionIsAttach.anchorSE[t3] = a3, i2 = g2.position = true;
        }
      }), !S2.anchorSE[0] || !S2.anchorSE[1] || S2.anchorSE[0] === S2.anchorSE[1]) throw new Error("`start` and `end` are required.");
      function x2(e3) {
        var t3 = a2.appendChild(y2.createElementNS(ae, "mask"));
        return t3.id = e3, t3.maskUnits.baseVal = SVGUnitTypes.SVG_UNIT_TYPE_USERSPACEONUSE, [t3.x, t3.y, t3.width, t3.height].forEach(function(e4) {
          e4.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PX, 0);
        }), t3;
      }
      function b2(e3) {
        var t3 = a2.appendChild(y2.createElementNS(ae, "marker"));
        return t3.id = e3, t3.markerUnits.baseVal = SVGMarkerElement.SVG_MARKERUNITS_STROKEWIDTH, t3.viewBox.baseVal || t3.setAttribute("viewBox", "0 0 0 0"), t3;
      }
      function k2(e3) {
        return [e3.width, e3.height].forEach(function(e4) {
          e4.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PERCENTAGE, 100);
        }), e3;
      }
      i2 && (c2 = (function(e3, t3) {
        var n3, a3;
        if (!(e3 = Ce(e3)) || !(n3 = Ce(t3))) throw new Error("Cannot get frames.");
        return e3.length && n3.length && (e3.reverse(), n3.reverse(), e3.some(function(t4) {
          return n3.some(function(e4) {
            return e4 === t4 && (a3 = e4.contentWindow, true);
          });
        })), a3 || window;
      })(false !== s2.optionIsAttach.anchorSE[0] ? _e[S2.anchorSE[0]._id].element : S2.anchorSE[0], false !== s2.optionIsAttach.anchorSE[1] ? _e[S2.anchorSE[1]._id].element : S2.anchorSE[1])) !== s2.baseWindow && (e2 = c2, f2 = (n2 = s2).aplStats, y2 = e2.document, m2 = C + "-" + n2._id, n2.pathList = {}, Ye(f2, de), Object.keys(Z).forEach(function(e3) {
        var t3 = e3 + "_enabled";
        f2[t3] && (Z[e3].remove(n2), f2[t3] = false);
      }), n2.baseWindow && n2.svg && n2.baseWindow.document.body.removeChild(n2.svg), Qe(n2.baseWindow = e2), n2.bodyOffset = qe(e2), n2.svg = t2 = y2.createElementNS(ae, "svg"), t2.className.baseVal = C, t2.viewBox.baseVal || t2.setAttribute("viewBox", "0 0 0 0"), n2.defs = a2 = t2.appendChild(y2.createElementNS(ae, "defs")), n2.linePath = l2 = a2.appendChild(y2.createElementNS(ae, "path")), l2.id = r2 = m2 + "-line-path", l2.className.baseVal = C + "-line-path", re && (l2.style.fill = "none"), n2.lineShape = l2 = a2.appendChild(y2.createElementNS(ae, "use")), l2.id = h2 = m2 + "-line-shape", l2.href.baseVal = "#" + r2, (o2 = a2.appendChild(y2.createElementNS(ae, "g"))).id = p2 = m2 + "-caps", n2.capsMaskAnchorSE = [0, 1].map(function() {
        var e3 = o2.appendChild(y2.createElementNS(ae, "path"));
        return e3.className.baseVal = C + "-caps-mask-anchor", e3;
      }), n2.lineMaskMarkerIdSE = [m2 + "-caps-mask-marker-0", m2 + "-caps-mask-marker-1"], n2.capsMaskMarkerSE = [0, 1].map(function(e3) {
        return b2(n2.lineMaskMarkerIdSE[e3]);
      }), n2.capsMaskMarkerShapeSE = [0, 1].map(function(e3) {
        e3 = n2.capsMaskMarkerSE[e3].appendChild(y2.createElementNS(ae, "use"));
        return e3.className.baseVal = C + "-caps-mask-marker-shape", e3;
      }), n2.capsMaskLine = l2 = o2.appendChild(y2.createElementNS(ae, "use")), l2.className.baseVal = C + "-caps-mask-line", l2.href.baseVal = "#" + h2, n2.maskBGRect = l2 = k2(a2.appendChild(y2.createElementNS(ae, "rect"))), l2.id = c2 = m2 + "-mask-bg-rect", l2.className.baseVal = C + "-mask-bg-rect", re && (l2.style.fill = "white"), n2.lineMask = k2(x2(n2.lineMaskId = m2 + "-line-mask")), n2.lineMaskBG = l2 = n2.lineMask.appendChild(y2.createElementNS(ae, "use")), l2.href.baseVal = "#" + c2, n2.lineMaskShape = l2 = n2.lineMask.appendChild(y2.createElementNS(ae, "use")), l2.className.baseVal = C + "-line-mask-shape", l2.href.baseVal = "#" + r2, l2.style.display = "none", n2.lineMaskCaps = l2 = n2.lineMask.appendChild(y2.createElementNS(ae, "use")), l2.href.baseVal = "#" + p2, n2.lineOutlineMask = k2(x2(e2 = m2 + "-line-outline-mask")), (l2 = n2.lineOutlineMask.appendChild(y2.createElementNS(ae, "use"))).href.baseVal = "#" + c2, n2.lineOutlineMaskShape = l2 = n2.lineOutlineMask.appendChild(y2.createElementNS(ae, "use")), l2.className.baseVal = C + "-line-outline-mask-shape", l2.href.baseVal = "#" + r2, n2.lineOutlineMaskCaps = l2 = n2.lineOutlineMask.appendChild(y2.createElementNS(ae, "use")), l2.href.baseVal = "#" + p2, n2.face = t2.appendChild(y2.createElementNS(ae, "g")), n2.lineFace = l2 = n2.face.appendChild(y2.createElementNS(ae, "use")), l2.href.baseVal = "#" + h2, n2.lineOutlineFace = l2 = n2.face.appendChild(y2.createElementNS(ae, "use")), l2.href.baseVal = "#" + h2, l2.style.mask = "url(#" + e2 + ")", l2.style.display = "none", n2.plugMaskIdSE = [m2 + "-plug-mask-0", m2 + "-plug-mask-1"], n2.plugMaskSE = [0, 1].map(function(e3) {
        return x2(n2.plugMaskIdSE[e3]);
      }), n2.plugMaskShapeSE = [0, 1].map(function(e3) {
        e3 = n2.plugMaskSE[e3].appendChild(y2.createElementNS(ae, "use"));
        return e3.className.baseVal = C + "-plug-mask-shape", e3;
      }), d2 = [], n2.plugOutlineMaskSE = [0, 1].map(function(e3) {
        return x2(d2[e3] = m2 + "-plug-outline-mask-" + e3);
      }), n2.plugOutlineMaskShapeSE = [0, 1].map(function(e3) {
        e3 = n2.plugOutlineMaskSE[e3].appendChild(y2.createElementNS(ae, "use"));
        return e3.className.baseVal = C + "-plug-outline-mask-shape", e3;
      }), n2.plugMarkerIdSE = [m2 + "-plug-marker-0", m2 + "-plug-marker-1"], n2.plugMarkerSE = [0, 1].map(function(e3) {
        e3 = b2(n2.plugMarkerIdSE[e3]);
        return re && (e3.markerUnits.baseVal = SVGMarkerElement.SVG_MARKERUNITS_USERSPACEONUSE), e3;
      }), n2.plugMarkerShapeSE = [0, 1].map(function(e3) {
        return n2.plugMarkerSE[e3].appendChild(y2.createElementNS(ae, "g"));
      }), n2.plugFaceSE = [0, 1].map(function(e3) {
        return n2.plugMarkerShapeSE[e3].appendChild(y2.createElementNS(ae, "use"));
      }), n2.plugOutlineFaceSE = [0, 1].map(function(e3) {
        var t3 = n2.plugMarkerShapeSE[e3].appendChild(y2.createElementNS(ae, "use"));
        return t3.style.mask = "url(#" + d2[e3] + ")", t3.style.display = "none", t3;
      }), n2.plugsFace = l2 = n2.face.appendChild(y2.createElementNS(ae, "use")), l2.className.baseVal = C + "-plugs-face", l2.href.baseVal = "#" + h2, l2.style.display = "none", n2.curStats.show_inAnim ? (n2.isShown = 1, w[f2.show_effect].stop(n2, true)) : n2.isShown || (t2.style.visibility = "hidden"), y2.body.appendChild(t2), [0, 1, 2].forEach(function(e3) {
        var t3, e3 = n2.options.labelSEM[e3];
        e3 && I(e3, "label") && (t3 = _e[e3._id]).conf.initSvg && t3.conf.initSvg(t3, n2);
      }), g2.line = g2.plug = g2.lineOutline = g2.plugOutline = g2.faces = g2.effect = true), g2.position = v2(S2, u2, "path", R, null, null, ue.path) || g2.position, g2.position = v2(S2, u2, "startSocket", V, "socketSE", 0) || g2.position, g2.position = v2(S2, u2, "endSocket", V, "socketSE", 1) || g2.position, [u2.startSocketGravity, u2.endSocketGravity].forEach(function(e3, t3) {
        var n3, a3, i3 = false;
        null != e3 && (Array.isArray(e3) ? pe(e3[0]) && pe(e3[1]) && (i3 = [e3[0], e3[1]], Array.isArray(S2.socketGravitySE[t3]) && (n3 = i3, a3 = S2.socketGravitySE[t3], n3.length === a3.length && n3.every(function(e4, t4) {
          return e4 === a3[t4];
        })) && (i3 = false)) : ((e3 + "").toLowerCase() === D ? i3 = null : pe(e3) && 0 <= e3 && (i3 = e3), i3 === S2.socketGravitySE[t3] && (i3 = false)), false !== i3 && (S2.socketGravitySE[t3] = i3, g2.position = true));
      }), g2.line = E2(S2, u2, "color", null, "lineColor", null, ue.lineColor, null, true) || g2.line, g2.line = E2(S2, u2, "size", null, "lineSize", null, ue.lineSize, function(e3) {
        return 0 < e3;
      }) || g2.line, ["startPlug", "endPlug"].forEach(function(e3, t3) {
        g2.plug = v2(S2, u2, e3, F, "plugSE", t3, ue.plugSE[t3]) || g2.plug, g2.plug = E2(S2, u2, e3 + "Color", "string", "plugColorSE", t3, null, null, true) || g2.plug, g2.plug = E2(S2, u2, e3 + "Size", null, "plugSizeSE", t3, ue.plugSizeSE[t3], function(e4) {
          return 0 < e4;
        }) || g2.plug;
      }), g2.lineOutline = E2(S2, u2, "outline", null, "lineOutlineEnabled", null, ue.lineOutlineEnabled) || g2.lineOutline, g2.lineOutline = E2(S2, u2, "outlineColor", null, "lineOutlineColor", null, ue.lineOutlineColor, null, true) || g2.lineOutline, g2.lineOutline = E2(S2, u2, "outlineSize", null, "lineOutlineSize", null, ue.lineOutlineSize, function(e3) {
        return 0 < e3 && e3 <= 0.48;
      }) || g2.lineOutline, ["startPlugOutline", "endPlugOutline"].forEach(function(e3, t3) {
        g2.plugOutline = E2(S2, u2, e3, null, "plugOutlineEnabledSE", t3, ue.plugOutlineEnabledSE[t3]) || g2.plugOutline, g2.plugOutline = E2(S2, u2, e3 + "Color", "string", "plugOutlineColorSE", t3, null, null, true) || g2.plugOutline, g2.plugOutline = E2(S2, u2, e3 + "Size", null, "plugOutlineSizeSE", t3, ue.plugOutlineSizeSE[t3], function(e4) {
          return 1 <= e4;
        }) || g2.plugOutline;
      }), ["startLabel", "endLabel", "middleLabel"].forEach(function(e3, t3) {
        var n3, a3, i3, o3 = u2[e3], l3 = S2.labelSEM[t3] && !s2.optionIsAttach.labelSEM[t3] ? _e[S2.labelSEM[t3]._id].text : S2.labelSEM[t3], r3 = false;
        if ((n3 = "string" == typeof o3) && (o3 = o3.trim()), (n3 || o3 && (r3 = I(o3, "label"))) && o3 !== l3) {
          if (S2.labelSEM[t3] && (at(s2, _e[S2.labelSEM[t3]._id]), S2.labelSEM[t3] = ""), o3) {
            if (r3 ? (a3 = _e[(i3 = o3)._id]).boundTargets.slice().forEach(function(e4) {
              a3.conf.removeOption(a3, e4);
            }) : i3 = new M(O.captionLabel, [o3]), !nt(s2, _e[i3._id], e3)) throw new Error("Can't bind attachment");
            S2.labelSEM[t3] = i3;
          }
          s2.optionIsAttach.labelSEM[t3] = r3;
        }
      }), Object.keys(Z).forEach(function(a3) {
        var e3, t3, o3 = Z[a3], n3 = a3 + "_enabled", i3 = a3 + "_options";
        function l3(a4) {
          var i4 = {};
          return o3.optionsConf.forEach(function(e4) {
            var t4 = e4[0], n4 = e4[3];
            null == e4[4] || i4[n4] || (i4[n4] = []), ("function" == typeof t4 ? t4 : "id" === t4 ? v2 : E2).apply(null, [i4, a4].concat(e4.slice(1)));
          }), i4;
        }
        function r3(e4) {
          var t4, n4 = a3 + "_animOptions";
          return e4.hasOwnProperty("animation") ? he(e4.animation) ? t4 = s2.curStats[n4] = et(e4.animation, o3.defaultAnimOptions) : (t4 = !!e4.animation, s2.curStats[n4] = t4 ? et({}, o3.defaultAnimOptions) : null) : (t4 = !!o3.defaultEnabled, s2.curStats[n4] = t4 ? et({}, o3.defaultAnimOptions) : null), t4;
        }
        u2.hasOwnProperty(a3) && (e3 = u2[a3], he(e3) ? (s2.curStats[n3] = true, t3 = s2.curStats[i3] = l3(e3), o3.anim && (s2.curStats[i3].animation = r3(e3))) : (t3 = s2.curStats[n3] = !!e3) && (s2.curStats[i3] = l3({}), o3.anim && (s2.curStats[i3].animation = r3({}))), ke(t3, S2[a3]) && (S2[a3] = t3, g2.effect = true));
      }), $e(s2, g2);
    }
    function ot(e2, t2, n2) {
      var a2 = { options: { ee: e2.ee, anchorSE: [], socketSE: [], socketGravitySE: [], plugSE: [], plugColorSE: [], plugSizeSE: [], plugOutlineEnabledSE: [], plugOutlineColorSE: [], plugOutlineSizeSE: [], labelSEM: ["", "", ""] }, optionIsAttach: { anchorSE: [false, false], labelSEM: [false, false, false] }, curStats: {}, aplStats: {}, attachments: [], events: {}, reflowTargets: [] };
      Ye(a2.curStats, de), Ye(a2.aplStats, de), Object.keys(Z).forEach(function(e3) {
        var t3 = Z[e3].stats;
        Ye(a2.curStats, t3), Ye(a2.aplStats, t3), a2.options[e3] = false;
      }), Ye(a2.curStats, fe), Ye(a2.aplStats, fe), a2.curStats.show_effect = ye, a2.curStats.show_animOptions = we(w[ye].defaultAnimOptions), Object.defineProperty(this, "_id", { value: ++ge }), a2._id = this._id, Se[this._id] = a2, 1 === arguments.length && (n2 = e2, e2 = null), n2 = n2 || {}, (e2 || t2) && (n2 = we(n2), e2 && (n2.start = e2), t2 && (n2.end = t2)), a2.isShown = a2.aplStats.show_on = !n2.hide;
      try {
        this.setOptions(n2);
      } catch {
      }
    }
    function lt(n2) {
      return function(e2) {
        var t2 = {};
        t2[n2] = e2, this.setOptions(t2);
      };
    }
    function rt(e2, t2) {
      var n2, a2 = { conf: e2, curStats: {}, aplStats: {}, boundTargets: [] }, i2 = {};
      e2.argOptions.every(function(e3) {
        return !(!t2.length || ("string" == typeof e3.type ? typeof t2[0] !== e3.type : "function" != typeof e3.type || !e3.type(t2[0]))) && (i2[e3.optionName] = t2.shift(), true);
      }), n2 = t2.length && he(t2[0]) ? we(t2[0]) : {}, Object.keys(i2).forEach(function(e3) {
        n2[e3] = i2[e3];
      }), e2.stats && (Ye(a2.curStats, e2.stats), Ye(a2.aplStats, e2.stats)), Object.defineProperty(this, "_id", { value: ++ve }), Object.defineProperty(this, "isRemoved", { get: function() {
        return !_e[this._id];
      } }), a2._id = this._id, e2.init && !e2.init(a2, n2) || (_e[this._id] = a2);
    }
    return Z = { dash: { stats: { dash_len: {}, dash_gap: {}, dash_maxOffset: {} }, anim: true, defaultAnimOptions: { duration: 1e3, timing: "linear" }, optionsConf: [["type", "len", "number", null, null, null, function(e2) {
      return 0 < e2;
    }], ["type", "gap", "number", null, null, null, function(e2) {
      return 0 < e2;
    }]], init: function(e2) {
      Ge(e2, "apl_line_strokeWidth", Z.dash.update), e2.lineFace.style.strokeDashoffset = 0, Z.dash.update(e2);
    }, remove: function(e2) {
      var t2 = e2.curStats;
      De(e2, "apl_line_strokeWidth", Z.dash.update), t2.dash_animId && (g.remove(t2.dash_animId), t2.dash_animId = null), e2.lineFace.style.strokeDasharray = "none", e2.lineFace.style.strokeDashoffset = 0, Ye(e2.aplStats, Z.dash.stats);
    }, update: function(t2) {
      var e2, n2 = t2.curStats, a2 = t2.aplStats, i2 = a2.dash_options, o2 = false;
      n2.dash_len = i2.len || 2 * a2.line_strokeWidth, n2.dash_gap = i2.gap || a2.line_strokeWidth, n2.dash_maxOffset = n2.dash_len + n2.dash_gap, o2 = Xe(t2, a2, "dash_len", n2.dash_len) || o2, (o2 = Xe(t2, a2, "dash_gap", n2.dash_gap) || o2) && (t2.lineFace.style.strokeDasharray = a2.dash_len + "," + a2.dash_gap), n2.dash_animOptions ? (o2 = Xe(t2, a2, "dash_maxOffset", n2.dash_maxOffset), a2.dash_animOptions && (o2 || ke(n2.dash_animOptions, a2.dash_animOptions)) && (n2.dash_animId && (e2 = g.stop(n2.dash_animId), g.remove(n2.dash_animId)), a2.dash_animOptions = null), a2.dash_animOptions || (n2.dash_animId = g.add(function(e3) {
        return (1 - e3) * a2.dash_maxOffset + "px";
      }, function(e3) {
        t2.lineFace.style.strokeDashoffset = e3;
      }, n2.dash_animOptions.duration, 0, n2.dash_animOptions.timing, false, e2), a2.dash_animOptions = we(n2.dash_animOptions))) : a2.dash_animOptions && (n2.dash_animId && (g.remove(n2.dash_animId), n2.dash_animId = null), t2.lineFace.style.strokeDashoffset = 0, a2.dash_animOptions = null);
    } }, gradient: { stats: { gradient_colorSE: { hasSE: true }, gradient_pointSE: { hasSE: true, hasProps: true } }, optionsConf: [["type", "startColor", "string", "colorSE", 0, null, null, true], ["type", "endColor", "string", "colorSE", 1, null, null, true]], init: function(e2) {
      var a2 = e2.baseWindow.document, t2 = e2.defs, n2 = C + "-" + e2._id + "-gradient";
      e2.efc_gradient_gradient = t2 = t2.appendChild(a2.createElementNS(ae, "linearGradient")), t2.id = n2, t2.gradientUnits.baseVal = SVGUnitTypes.SVG_UNIT_TYPE_USERSPACEONUSE, [t2.x1, t2.y1, t2.x2, t2.y2].forEach(function(e3) {
        e3.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PX, 0);
      }), e2.efc_gradient_stopSE = [0, 1].map(function(t3) {
        var n3 = e2.efc_gradient_gradient.appendChild(a2.createElementNS(ae, "stop"));
        try {
          n3.offset.baseVal = t3;
        } catch (e3) {
          if (e3.code !== DOMException.NO_MODIFICATION_ALLOWED_ERR) throw e3;
          n3.setAttribute("offset", t3);
        }
        return n3;
      }), Ge(e2, "cur_plug_colorSE", Z.gradient.update), Ge(e2, "apl_path", Z.gradient.update), e2.curStats.line_altColor = true, e2.lineFace.style.stroke = "url(#" + n2 + ")", Z.gradient.update(e2);
    }, remove: function(e2) {
      e2.efc_gradient_gradient && (e2.defs.removeChild(e2.efc_gradient_gradient), e2.efc_gradient_gradient = e2.efc_gradient_stopSE = null), De(e2, "cur_plug_colorSE", Z.gradient.update), De(e2, "apl_path", Z.gradient.update), e2.curStats.line_altColor = false, e2.lineFace.style.stroke = e2.curStats.line_color, Ye(e2.aplStats, Z.gradient.stats);
    }, update: function(a2) {
      var e2, i2 = a2.curStats, o2 = a2.aplStats, t2 = o2.gradient_options, n2 = a2.pathList.animVal || a2.pathList.baseVal;
      [0, 1].forEach(function(e3) {
        i2.gradient_colorSE[e3] = t2.colorSE[e3] || i2.plug_colorSE[e3];
      }), e2 = n2[0][0], i2.gradient_pointSE[0] = { x: e2.x, y: e2.y }, e2 = (n2 = n2[n2.length - 1])[n2.length - 1], i2.gradient_pointSE[1] = { x: e2.x, y: e2.y }, [0, 1].forEach(function(t3) {
        var n3;
        Xe(a2, o2.gradient_colorSE, t3, n3 = i2.gradient_colorSE[t3]) && (re ? (n3 = Oe(n3), a2.efc_gradient_stopSE[t3].style.stopColor = n3[1], a2.efc_gradient_stopSE[t3].style.stopOpacity = n3[0]) : a2.efc_gradient_stopSE[t3].style.stopColor = n3), ["x", "y"].forEach(function(e3) {
          (n3 = i2.gradient_pointSE[t3][e3]) !== o2.gradient_pointSE[t3][e3] && (a2.efc_gradient_gradient[e3 + (t3 + 1)].baseVal.value = o2.gradient_pointSE[t3][e3] = n3);
        });
      });
    } }, dropShadow: { stats: { dropShadow_dx: {}, dropShadow_dy: {}, dropShadow_blur: {}, dropShadow_color: {}, dropShadow_opacity: {}, dropShadow_x: {}, dropShadow_y: {} }, optionsConf: [["type", "dx", null, null, null, 2], ["type", "dy", null, null, null, 4], ["type", "blur", null, null, null, 3, function(e2) {
      return 0 <= e2;
    }], ["type", "color", null, null, null, "#000", null, true], ["type", "opacity", null, null, null, 0.8, function(e2) {
      return 0 <= e2 && e2 <= 1;
    }]], init: function(t2) {
      var e2, n2, a2, i2, o2 = t2.baseWindow.document, l2 = t2.defs, r2 = C + "-" + t2._id + "-dropShadow", s2 = (e2 = o2, n2 = r2, i2 = {}, "boolean" != typeof u && (u = !!window.SVGFEDropShadowElement && !re), i2.elmsAppend = [i2.elmFilter = o2 = e2.createElementNS(ae, "filter")], o2.filterUnits.baseVal = SVGUnitTypes.SVG_UNIT_TYPE_USERSPACEONUSE, o2.x.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PX, 0), o2.y.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PX, 0), o2.width.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PERCENTAGE, 100), o2.height.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PERCENTAGE, 100), o2.id = n2, u ? (i2.elmOffset = i2.elmBlur = a2 = o2.appendChild(e2.createElementNS(ae, "feDropShadow")), i2.styleFlood = a2.style) : (i2.elmBlur = o2.appendChild(e2.createElementNS(ae, "feGaussianBlur")), i2.elmOffset = a2 = o2.appendChild(e2.createElementNS(ae, "feOffset")), a2.result.baseVal = "offsetblur", a2 = o2.appendChild(e2.createElementNS(ae, "feFlood")), i2.styleFlood = a2.style, (a2 = o2.appendChild(e2.createElementNS(ae, "feComposite"))).in2.baseVal = "offsetblur", a2.operator.baseVal = SVGFECompositeElement.SVG_FECOMPOSITE_OPERATOR_IN, (a2 = o2.appendChild(e2.createElementNS(ae, "feMerge"))).appendChild(e2.createElementNS(ae, "feMergeNode")), a2.appendChild(e2.createElementNS(ae, "feMergeNode")).in1.baseVal = "SourceGraphic"), i2);
      ["elmFilter", "elmOffset", "elmBlur", "styleFlood", "elmsAppend"].forEach(function(e3) {
        t2["efc_dropShadow_" + e3] = s2[e3];
      }), s2.elmsAppend.forEach(function(e3) {
        l2.appendChild(e3);
      }), t2.face.setAttribute("filter", "url(#" + r2 + ")"), Ge(t2, "new_edge4viewBox", Z.dropShadow.adjustEdge), Z.dropShadow.update(t2);
    }, remove: function(e2) {
      var t2 = e2.defs;
      e2.efc_dropShadow_elmsAppend && (e2.efc_dropShadow_elmsAppend.forEach(function(e3) {
        t2.removeChild(e3);
      }), e2.efc_dropShadow_elmFilter = e2.efc_dropShadow_elmOffset = e2.efc_dropShadow_elmBlur = e2.efc_dropShadow_styleFlood = e2.efc_dropShadow_elmsAppend = null), De(e2, "new_edge4viewBox", Z.dropShadow.adjustEdge), $e(e2, {}), e2.face.removeAttribute("filter"), Ye(e2.aplStats, Z.dropShadow.stats);
    }, update: function(e2) {
      var t2, n2, a2 = e2.curStats, i2 = e2.aplStats, o2 = i2.dropShadow_options;
      a2.dropShadow_dx = t2 = o2.dx, Xe(e2, i2, "dropShadow_dx", t2) && (e2.efc_dropShadow_elmOffset.dx.baseVal = t2, n2 = true), a2.dropShadow_dy = t2 = o2.dy, Xe(e2, i2, "dropShadow_dy", t2) && (e2.efc_dropShadow_elmOffset.dy.baseVal = t2, n2 = true), a2.dropShadow_blur = t2 = o2.blur, Xe(e2, i2, "dropShadow_blur", t2) && (e2.efc_dropShadow_elmBlur.setStdDeviation(t2, t2), n2 = true), n2 && $e(e2, {}), a2.dropShadow_color = t2 = o2.color, Xe(e2, i2, "dropShadow_color", t2) && (e2.efc_dropShadow_styleFlood.floodColor = t2), a2.dropShadow_opacity = t2 = o2.opacity, Xe(e2, i2, "dropShadow_opacity", t2) && (e2.efc_dropShadow_styleFlood.floodOpacity = t2);
    }, adjustEdge: function(a2, i2) {
      var e2, o2 = a2.curStats, l2 = a2.aplStats;
      null != o2.dropShadow_dx && (e2 = 3 * o2.dropShadow_blur, (e2 = { x1: i2.x1 - e2 + o2.dropShadow_dx, y1: i2.y1 - e2 + o2.dropShadow_dy, x2: i2.x2 + e2 + o2.dropShadow_dx, y2: i2.y2 + e2 + o2.dropShadow_dy }).x1 < i2.x1 && (i2.x1 = e2.x1), e2.y1 < i2.y1 && (i2.y1 = e2.y1), e2.x2 > i2.x2 && (i2.x2 = e2.x2), e2.y2 > i2.y2 && (i2.y2 = e2.y2), ["x", "y"].forEach(function(e3) {
        var t2, n2 = "dropShadow_" + e3;
        o2[n2] = t2 = i2[e3 + "1"], Xe(a2, l2, n2, t2) && (a2.efc_dropShadow_elmFilter[e3].baseVal.value = t2);
      }));
    } } }, Object.keys(Z).forEach(function(e2) {
      var t2 = Z[e2], n2 = t2.stats;
      n2[e2 + "_enabled"] = { iniValue: false }, n2[e2 + "_options"] = { hasProps: true }, t2.anim && (n2[e2 + "_animOptions"] = {}, n2[e2 + "_animId"] = {});
    }), w = { none: { defaultAnimOptions: {}, init: function(e2, t2) {
      var n2 = e2.curStats;
      n2.show_animId && (g.remove(n2.show_animId), n2.show_animId = null), w.none.start(e2, t2);
    }, start: function(e2, t2) {
      w.none.stop(e2, true);
    }, stop: function(e2, t2, n2) {
      var a2 = e2.curStats;
      return n2 = null != n2 ? n2 : e2.aplStats.show_on, a2.show_inAnim = false, t2 && Je(e2, n2), n2 ? 1 : 0;
    } }, fade: { defaultAnimOptions: { duration: 300, timing: "linear" }, init: function(n2, e2) {
      var t2 = n2.curStats, a2 = n2.aplStats;
      t2.show_animId && g.remove(t2.show_animId), t2.show_animId = g.add(function(e3) {
        return e3;
      }, function(e3, t3) {
        t3 ? w.fade.stop(n2, true) : (n2.svg.style.opacity = e3 + "", ie && (je(n2, n2.svg), He(n2)));
      }, a2.show_animOptions.duration, 1, a2.show_animOptions.timing, null, false), w.fade.start(n2, e2);
    }, start: function(e2, t2) {
      var n2, a2 = e2.curStats;
      a2.show_inAnim && (n2 = g.stop(a2.show_animId)), Je(e2, 1), a2.show_inAnim = true, g.start(a2.show_animId, !e2.aplStats.show_on, null != t2 ? t2 : n2);
    }, stop: function(e2, t2, n2) {
      var a2, i2 = e2.curStats;
      return n2 = null != n2 ? n2 : e2.aplStats.show_on, a2 = i2.show_inAnim ? g.stop(i2.show_animId) : n2 ? 1 : 0, i2.show_inAnim = false, t2 && (e2.svg.style.opacity = n2 ? "" : "0", Je(e2, n2)), a2;
    } }, draw: { defaultAnimOptions: { duration: 500, timing: [0.58, 0, 0.42, 1] }, init: function(n2, e2) {
      var t2 = n2.curStats, a2 = n2.aplStats, o2 = n2.pathList.baseVal, i2 = Re(o2), l2 = i2.segsLen, r2 = i2.lenAll;
      t2.show_animId && g.remove(t2.show_animId), t2.show_animId = g.add(function(e3) {
        var t3, n3, a3, i3 = -1;
        if (0 === e3) n3 = [[o2[0][0], o2[0][0]]];
        else if (1 === e3) n3 = o2;
        else {
          for (t3 = r2 * e3, n3 = []; t3 >= l2[++i3]; ) n3.push(o2[i3]), t3 -= l2[i3];
          t3 && (2 === (a3 = o2[i3]).length ? n3.push([a3[0], Ve(a3[0], a3[1], t3 / l2[i3])]) : (e3 = Ne(a3[0], a3[1], a3[2], a3[3], We(a3[0], a3[1], a3[2], a3[3], t3)), n3.push([a3[0], e3.fromP1, e3.fromP2, e3])));
        }
        return n3;
      }, function(e3, t3) {
        t3 ? w.draw.stop(n2, true) : (n2.pathList.animVal = e3, $e(n2, { path: true }));
      }, a2.show_animOptions.duration, 1, a2.show_animOptions.timing, null, false), w.draw.start(n2, e2);
    }, start: function(e2, t2) {
      var n2, a2 = e2.curStats;
      a2.show_inAnim && (n2 = g.stop(a2.show_animId)), Je(e2, 1), a2.show_inAnim = true, Ge(e2, "apl_position", w.draw.update), g.start(a2.show_animId, !e2.aplStats.show_on, null != t2 ? t2 : n2);
    }, stop: function(e2, t2, n2) {
      var a2, i2 = e2.curStats;
      return n2 = null != n2 ? n2 : e2.aplStats.show_on, a2 = i2.show_inAnim ? g.stop(i2.show_animId) : n2 ? 1 : 0, i2.show_inAnim = false, t2 && (e2.pathList.animVal = n2 ? null : [[e2.pathList.baseVal[0][0], e2.pathList.baseVal[0][0]]], $e(e2, { path: true }), Je(e2, n2)), a2;
    }, update: function(e2) {
      De(e2, "apl_position", w.draw.update), e2.curStats.show_inAnim ? w.draw.init(e2, w.draw.stop(e2)) : e2.aplStats.show_animOptions = {};
    } } }, [["start", "anchorSE", 0], ["end", "anchorSE", 1], ["color", "lineColor"], ["size", "lineSize"], ["startSocketGravity", "socketGravitySE", 0], ["endSocketGravity", "socketGravitySE", 1], ["startPlugColor", "plugColorSE", 0], ["endPlugColor", "plugColorSE", 1], ["startPlugSize", "plugSizeSE", 0], ["endPlugSize", "plugSizeSE", 1], ["outline", "lineOutlineEnabled"], ["outlineColor", "lineOutlineColor"], ["outlineSize", "lineOutlineSize"], ["startPlugOutline", "plugOutlineEnabledSE", 0], ["endPlugOutline", "plugOutlineEnabledSE", 1], ["startPlugOutlineColor", "plugOutlineColorSE", 0], ["endPlugOutlineColor", "plugOutlineColorSE", 1], ["startPlugOutlineSize", "plugOutlineSizeSE", 0], ["endPlugOutlineSize", "plugOutlineSizeSE", 1]].forEach(function(e2) {
      var t2 = e2[0], n2 = e2[1], a2 = e2[2];
      Object.defineProperty(ot.prototype, t2, { get: function() {
        var e3 = null != a2 ? Se[this._id].options[n2][a2] : n2 ? Se[this._id].options[n2] : Se[this._id].options[t2];
        return null == e3 ? D : we(e3);
      }, set: lt(t2), enumerable: true });
    }), [["path", R], ["startSocket", V, "socketSE", 0], ["endSocket", V, "socketSE", 1], ["startPlug", F, "plugSE", 0], ["endPlug", F, "plugSE", 1]].forEach(function(e2) {
      var a2 = e2[0], i2 = e2[1], o2 = e2[2], l2 = e2[3];
      Object.defineProperty(ot.prototype, a2, { get: function() {
        var t2, n2 = null != l2 ? Se[this._id].options[o2][l2] : o2 ? Se[this._id].options[o2] : Se[this._id].options[a2];
        return n2 ? Object.keys(i2).some(function(e3) {
          return i2[e3] === n2 && (t2 = e3, true);
        }) ? t2 : new Error("It's broken") : D;
      }, set: lt(a2), enumerable: true });
    }), Object.keys(Z).forEach(function(n2) {
      var a2 = Z[n2];
      Object.defineProperty(ot.prototype, n2, { get: function() {
        var s2, e2, t2 = Se[this._id].options[n2];
        return he(t2) ? (s2 = t2, e2 = a2.optionsConf.reduce(function(e3, t3) {
          var n3, a3 = t3[0], i2 = t3[1], o2 = t3[2], l2 = t3[3], t3 = t3[4], r2 = null != t3 ? s2[l2][t3] : l2 ? s2[l2] : s2[i2];
          return e3[i2] = "id" === a3 ? r2 ? Object.keys(o2).some(function(e4) {
            return o2[e4] === r2 && (n3 = e4, true);
          }) ? n3 : new Error("It's broken") : D : null == r2 ? D : we(r2), e3;
        }, {}), a2.anim && (e2.animation = we(s2.animation)), e2) : t2;
      }, set: lt(n2), enumerable: true });
    }), ["startLabel", "endLabel", "middleLabel"].forEach(function(e2, n2) {
      Object.defineProperty(ot.prototype, e2, { get: function() {
        var e3 = Se[this._id], t2 = e3.options;
        return t2.labelSEM[n2] && !e3.optionIsAttach.labelSEM[n2] ? _e[t2.labelSEM[n2]._id].text : t2.labelSEM[n2] || "";
      }, set: lt(e2), enumerable: true });
    }), ot.prototype.setOptions = function(e2) {
      return it(Se[this._id], e2), this;
    }, ot.prototype.position = function() {
      return $e(Se[this._id], { position: true }), this;
    }, ot.prototype.remove = function() {
      var t2 = Se[this._id], n2 = t2.curStats;
      Object.keys(Z).forEach(function(e2) {
        e2 += "_animId";
        n2[e2] && g.remove(n2[e2]);
      }), n2.show_animId && g.remove(n2.show_animId), t2.attachments.slice().forEach(function(e2) {
        at(t2, e2);
      }), t2.baseWindow && t2.svg && t2.baseWindow.document.body.removeChild(t2.svg), delete Se[this._id];
    }, ot.prototype.show = function(e2, t2) {
      return tt(Se[this._id], true, e2, t2), this;
    }, ot.prototype.hide = function(e2, t2) {
      return tt(Se[this._id], false, e2, t2), this;
    }, o = function(t2) {
      t2 && _e[t2._id] && (t2.boundTargets.slice().forEach(function(e2) {
        at(e2.props, t2, true);
      }), t2.conf.remove && t2.conf.remove(t2), delete _e[t2._id]);
    }, rt.prototype.remove = function() {
      var t2 = this, n2 = _e[t2._id];
      n2 && (n2.boundTargets.slice().forEach(function(e2) {
        n2.conf.removeOption(n2, e2);
      }), ze(function() {
        var e2 = _e[t2._id];
        e2 && (console.error("LeaderLineAttachment was not removed by removeOption"), o(e2));
      }));
    }, M = rt, window.LeaderLineAttachment = M, I = function(e2, t2) {
      return e2 instanceof M && (!(e2.isRemoved || t2 && _e[e2._id].conf.type !== t2) || null);
    }, O = { pointAnchor: { type: "anchor", argOptions: [{ optionName: "element", type: Me }], init: function(e2, t2) {
      return e2.element = O.pointAnchor.checkElement(t2.element), e2.x = O.pointAnchor.parsePercent(t2.x, true) || [0.5, true], e2.y = O.pointAnchor.parsePercent(t2.y, true) || [0.5, true], true;
    }, removeOption: function(e2, t2) {
      var n2 = t2.props, a2 = {}, i2 = e2.element, e2 = n2.options.anchorSE["start" === t2.optionName ? 1 : 0];
      i2 === e2 && (i2 = e2 === document.body ? new M(O.pointAnchor, [i2]) : document.body), a2[t2.optionName] = i2, it(n2, a2);
    }, getBBoxNest: function(e2, t2) {
      var n2 = Le(e2.element, t2.baseWindow), a2 = n2.width, t2 = n2.height;
      return n2.width = n2.height = 0, n2.left = n2.right = n2.left + e2.x[0] * (e2.x[1] ? a2 : 1), n2.top = n2.bottom = n2.top + e2.y[0] * (e2.y[1] ? t2 : 1), n2;
    }, parsePercent: function(e2, t2) {
      var n2, a2, i2 = false;
      return pe(e2) ? a2 = e2 : "string" == typeof e2 && (n2 = m.exec(e2)) && n2[2] && (i2 = 0 !== (a2 = parseFloat(n2[1]) / 100)), null != a2 && (t2 || 0 <= a2) ? [a2, i2] : null;
    }, checkElement: function(e2) {
      if (null == e2) e2 = document.body;
      else if (!Me(e2)) throw new Error("`element` must be Element");
      return e2;
    } }, areaAnchor: { type: "anchor", argOptions: [{ optionName: "element", type: Me }, { optionName: "shape", type: "string" }], stats: { color: {}, strokeWidth: {}, elementWidth: {}, elementHeight: {}, elementLeft: {}, elementTop: {}, pathListRel: {}, bBoxRel: {}, pathData: {}, viewBoxBBox: { hasProps: true }, dashLen: {}, dashGap: {} }, init: function(a2, e2) {
      var t2, n2 = [];
      return a2.element = O.pointAnchor.checkElement(e2.element), "string" == typeof e2.color && (a2.color = e2.color.trim()), "string" == typeof e2.fillColor && (a2.fill = e2.fillColor.trim()), pe(e2.size) && 0 <= e2.size && (a2.size = e2.size), e2.dash && (a2.dash = true, pe(e2.dash.len) && 0 < e2.dash.len && (a2.dashLen = e2.dash.len), pe(e2.dash.gap) && 0 < e2.dash.gap && (a2.dashGap = e2.dash.gap)), "circle" === e2.shape ? a2.shape = e2.shape : "polygon" === e2.shape && Array.isArray(e2.points) && 3 <= e2.points.length && e2.points.every(function(e3) {
        var t3 = {};
        return !(!(t3.x = O.pointAnchor.parsePercent(e3[0], true)) || !(t3.y = O.pointAnchor.parsePercent(e3[1], true))) && (n2.push(t3), (t3.x[1] || t3.y[1]) && (a2.hasRatio = true), true);
      }) ? (a2.shape = e2.shape, a2.points = n2) : (a2.shape = "rect", a2.radius = pe(e2.radius) && 0 <= e2.radius ? e2.radius : 0), "rect" !== a2.shape && "circle" !== a2.shape || (a2.x = O.pointAnchor.parsePercent(e2.x, true) || [-0.05, true], a2.y = O.pointAnchor.parsePercent(e2.y, true) || [-0.05, true], a2.width = O.pointAnchor.parsePercent(e2.width) || [1.1, true], a2.height = O.pointAnchor.parsePercent(e2.height) || [1.1, true], (a2.x[1] || a2.y[1] || a2.width[1] || a2.height[1]) && (a2.hasRatio = true)), t2 = a2.element.ownerDocument, a2.svg = e2 = t2.createElementNS(ae, "svg"), e2.className.baseVal = C + "-areaAnchor", e2.viewBox.baseVal || e2.setAttribute("viewBox", "0 0 0 0"), a2.path = e2.appendChild(t2.createElementNS(ae, "path")), a2.path.style.fill = a2.fill || "none", a2.isShown = false, e2.style.visibility = "hidden", t2.body.appendChild(e2), Qe(t2 = t2.defaultView), a2.bodyOffset = qe(t2), a2.updateColor = function() {
        var e3 = a2.curStats, t3 = a2.aplStats, n3 = a2.boundTargets.length ? a2.boundTargets[0].props.curStats : null;
        e3.color = n3 = a2.color || (n3 ? n3.line_color : ue.lineColor), Xe(a2, t3, "color", n3) && (a2.path.style.stroke = n3);
      }, a2.updateShow = function() {
        Je(a2, a2.boundTargets.some(function(e3) {
          return true === e3.props.isShown;
        }));
      }, true;
    }, bind: function(e2, t2) {
      t2 = t2.props;
      return e2.color || Ge(t2, "cur_line_color", e2.updateColor), Ge(t2, "svgShow", e2.updateShow), ze(function() {
        e2.updateColor(), e2.updateShow();
      }), true;
    }, unbind: function(e2, t2) {
      t2 = t2.props;
      e2.color || De(t2, "cur_line_color", e2.updateColor), De(t2, "svgShow", e2.updateShow), 1 < e2.boundTargets.length && ze(function() {
        e2.updateColor(), e2.updateShow(), O.areaAnchor.update(e2) && e2.boundTargets.forEach(function(e3) {
          $e(e3.props, { position: true });
        });
      });
    }, removeOption: function(e2, t2) {
      O.pointAnchor.removeOption(e2, t2);
    }, remove: function(t2) {
      t2.boundTargets.length && (console.error("LeaderLineAttachment was not unbound by remove"), t2.boundTargets.forEach(function(e2) {
        O.areaAnchor.unbind(t2, e2);
      })), t2.svg.parentNode.removeChild(t2.svg);
    }, getStrokeWidth: function(e2, t2) {
      return O.areaAnchor.update(e2) && 1 < e2.boundTargets.length && ze(function() {
        e2.boundTargets.forEach(function(e3) {
          e3.props !== t2 && $e(e3.props, { position: true });
        });
      }), e2.curStats.strokeWidth;
    }, getPathData: function(e2, t2) {
      var n2 = Le(e2.element, t2.baseWindow);
      return Be(e2.curStats.pathListRel, function(e3) {
        e3.x += n2.left, e3.y += n2.top;
      });
    }, getBBoxNest: function(e2, t2) {
      t2 = Le(e2.element, t2.baseWindow), e2 = e2.curStats.bBoxRel;
      return { left: e2.left + t2.left, top: e2.top + t2.top, right: e2.right + t2.left, bottom: e2.bottom + t2.top, width: e2.width, height: e2.height };
    }, update: function(t2) {
      var n2, a2, i2, o2, e2, l2, r2, s2, u2, h2, p2, c2, d2, f2, y2, m2, S2 = t2.curStats, g2 = t2.aplStats, _2 = t2.boundTargets.length ? t2.boundTargets[0].props.curStats : null, v2 = {};
      if (v2.strokeWidth = Xe(t2, S2, "strokeWidth", null != t2.size ? t2.size : _2 ? _2.line_strokeWidth : ue.lineSize), n2 = Ie(t2.element), v2.elementWidth = Xe(t2, S2, "elementWidth", n2.width), v2.elementHeight = Xe(t2, S2, "elementHeight", n2.height), v2.elementLeft = Xe(t2, S2, "elementLeft", n2.left), v2.elementTop = Xe(t2, S2, "elementTop", n2.top), v2.strokeWidth || t2.hasRatio && (v2.elementWidth || v2.elementHeight)) {
        switch (t2.shape) {
          case "rect":
            (c2 = { left: t2.x[0] * (t2.x[1] ? n2.width : 1), top: t2.y[0] * (t2.y[1] ? n2.height : 1), width: t2.width[0] * (t2.width[1] ? n2.width : 1), height: t2.height[0] * (t2.height[1] ? n2.height : 1) }).right = c2.left + c2.width, c2.bottom = c2.top + c2.height, p2 = S2.strokeWidth / 2, s2 = (r2 = Math.min(c2.width, c2.height)) ? r2 / 2 * Math.SQRT2 + p2 : 0, h2 = (r2 = t2.radius ? t2.radius <= s2 ? t2.radius : s2 : 0) ? (s2 = (r2 - p2) / Math.SQRT2, h2 = [{ x: c2.left - (u2 = r2 - s2), y: c2.top + s2 }, { x: c2.left + s2, y: c2.top - u2 }, { x: c2.right - s2, y: c2.top - u2 }, { x: c2.right + u2, y: c2.top + s2 }, { x: c2.right + u2, y: c2.bottom - s2 }, { x: c2.right - s2, y: c2.bottom + u2 }, { x: c2.left + s2, y: c2.bottom + u2 }, { x: c2.left - u2, y: c2.bottom - s2 }], S2.pathListRel = [[h2[0], { x: h2[0].x, y: h2[0].y - (p2 = r2 * te) }, { x: h2[1].x - p2, y: h2[1].y }, h2[1]]], h2[1].x !== h2[2].x && S2.pathListRel.push([h2[1], h2[2]]), S2.pathListRel.push([h2[2], { x: h2[2].x + p2, y: h2[2].y }, { x: h2[3].x, y: h2[3].y - p2 }, h2[3]]), h2[3].y !== h2[4].y && S2.pathListRel.push([h2[3], h2[4]]), S2.pathListRel.push([h2[4], { x: h2[4].x, y: h2[4].y + p2 }, { x: h2[5].x + p2, y: h2[5].y }, h2[5]]), h2[5].x !== h2[6].x && S2.pathListRel.push([h2[5], h2[6]]), S2.pathListRel.push([h2[6], { x: h2[6].x - p2, y: h2[6].y }, { x: h2[7].x, y: h2[7].y + p2 }, h2[7]]), h2[7].y !== h2[0].y && S2.pathListRel.push([h2[7], h2[0]]), S2.pathListRel.push([]), u2 = r2 - s2 + S2.strokeWidth / 2, [{ x: c2.left - u2, y: c2.top - u2 }, { x: c2.right + u2, y: c2.bottom + u2 }]) : (u2 = S2.strokeWidth / 2, h2 = [{ x: c2.left - u2, y: c2.top - u2 }, { x: c2.right + u2, y: c2.bottom + u2 }], S2.pathListRel = [[h2[0], { x: h2[1].x, y: h2[0].y }], [{ x: h2[1].x, y: h2[0].y }, h2[1]], [h2[1], { x: h2[0].x, y: h2[1].y }], []], [{ x: c2.left - S2.strokeWidth, y: c2.top - S2.strokeWidth }, { x: c2.right + S2.strokeWidth, y: c2.bottom + S2.strokeWidth }]), S2.bBoxRel = { left: h2[0].x, top: h2[0].y, right: h2[1].x, bottom: h2[1].y, width: h2[1].x - h2[0].x, height: h2[1].y - h2[0].y };
            break;
          case "circle":
            (l2 = { left: t2.x[0] * (t2.x[1] ? n2.width : 1), top: t2.y[0] * (t2.y[1] ? n2.height : 1), width: t2.width[0] * (t2.width[1] ? n2.width : 1), height: t2.height[0] * (t2.height[1] ? n2.height : 1) }).width || l2.height || (l2.width = l2.height = 10), l2.width || (l2.width = l2.height), l2.height || (l2.height = l2.width), l2.right = l2.left + l2.width, l2.bottom = l2.top + l2.height, p2 = l2.left + l2.width / 2, r2 = l2.top + l2.height / 2, e2 = S2.strokeWidth / 2, s2 = l2.width / 2, u2 = l2.height / 2, c2 = s2 * Math.SQRT2 + e2, h2 = u2 * Math.SQRT2 + e2, S2.pathListRel = [[(e2 = [{ x: p2 - c2, y: r2 }, { x: p2, y: r2 - h2 }, { x: p2 + c2, y: r2 }, { x: p2, y: r2 + h2 }])[0], { x: e2[0].x, y: e2[0].y - (p2 = h2 * te) }, { x: e2[1].x - (r2 = c2 * te), y: e2[1].y }, e2[1]], [e2[1], { x: e2[1].x + r2, y: e2[1].y }, { x: e2[2].x, y: e2[2].y - p2 }, e2[2]], [e2[2], { x: e2[2].x, y: e2[2].y + p2 }, { x: e2[3].x + r2, y: e2[3].y }, e2[3]], [e2[3], { x: e2[3].x - r2, y: e2[3].y }, { x: e2[0].x, y: e2[0].y + p2 }, e2[0]], []], s2 = c2 - s2 + S2.strokeWidth / 2, u2 = h2 - u2 + S2.strokeWidth / 2, e2 = [{ x: l2.left - s2, y: l2.top - u2 }, { x: l2.right + s2, y: l2.bottom + u2 }], S2.bBoxRel = { left: e2[0].x, top: e2[0].y, right: e2[1].x, bottom: e2[1].y, width: e2[1].x - e2[0].x, height: e2[1].y - e2[0].y };
            break;
          case "polygon":
            t2.points.forEach(function(e3) {
              var t3 = e3.x[0] * (e3.x[1] ? n2.width : 1), e3 = e3.y[0] * (e3.y[1] ? n2.height : 1);
              i2 ? (t3 < i2.left && (i2.left = t3), t3 > i2.right && (i2.right = t3), e3 < i2.top && (i2.top = e3), e3 > i2.bottom && (i2.bottom = e3)) : i2 = { left: t3, right: t3, top: e3, bottom: e3 }, o2 ? S2.pathListRel.push([o2, { x: t3, y: e3 }]) : S2.pathListRel = [], o2 = { x: t3, y: e3 };
            }), S2.pathListRel.push([]), e2 = S2.strokeWidth / 2, e2 = [{ x: i2.left - e2, y: i2.top - e2 }, { x: i2.right + e2, y: i2.bottom + e2 }], S2.bBoxRel = { left: e2[0].x, top: e2[0].y, right: e2[1].x, bottom: e2[1].y, width: e2[1].x - e2[0].x, height: e2[1].y - e2[0].y };
        }
        v2.pathListRel = v2.bBoxRel = true;
      }
      return (v2.pathListRel || v2.elementLeft || v2.elementTop) && (S2.pathData = Be(S2.pathListRel, function(e3) {
        e3.x += n2.left, e3.y += n2.top;
      })), Xe(t2, g2, "strokeWidth", a2 = S2.strokeWidth) && (t2.path.style.strokeWidth = a2 + "px"), Fe(a2 = S2.pathData, g2.pathData) && (t2.path.setPathData(a2), g2.pathData = a2, v2.pathData = true), t2.dash && (!v2.pathData && (!v2.strokeWidth || t2.dashLen && t2.dashGap) || (S2.dashLen = t2.dashLen || 2 * S2.strokeWidth, S2.dashGap = t2.dashGap || S2.strokeWidth), v2.dash = Xe(t2, g2, "dashLen", S2.dashLen) || v2.dash, v2.dash = Xe(t2, g2, "dashGap", S2.dashGap) || v2.dash, v2.dash && (t2.path.style.strokeDasharray = g2.dashLen + "," + g2.dashGap)), d2 = S2.viewBoxBBox, f2 = g2.viewBoxBBox, y2 = t2.svg.viewBox.baseVal, m2 = t2.svg.style, d2.x = S2.bBoxRel.left + n2.left, d2.y = S2.bBoxRel.top + n2.top, d2.width = S2.bBoxRel.width, d2.height = S2.bBoxRel.height, ["x", "y", "width", "height"].forEach(function(e3) {
        (a2 = d2[e3]) !== f2[e3] && (y2[e3] = f2[e3] = a2, m2[Q[e3]] = a2 + ("x" === e3 || "y" === e3 ? t2.bodyOffset[e3] : 0) + "px");
      }), v2.strokeWidth || v2.pathListRel || v2.bBoxRel;
    } }, mouseHoverAnchor: { type: "anchor", argOptions: [{ optionName: "element", type: Me }, { optionName: "showEffectName", type: "string" }], style: { backgroundImage: "url('data:image/svg+xml;charset=utf-8;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0Ij48cG9seWdvbiBwb2ludHM9IjI0LDAgMCw4IDgsMTEgMCwxOSA1LDI0IDEzLDE2IDE2LDI0IiBmaWxsPSJjb3JhbCIvPjwvc3ZnPg==')", backgroundSize: "", backgroundRepeat: "no-repeat", backgroundColor: "#f8f881", cursor: "default" }, hoverStyle: { backgroundImage: "none", backgroundColor: "#fadf8f" }, padding: { top: 1, right: 15, bottom: 1, left: 2 }, minHeight: 15, backgroundPosition: { right: 2, top: 2 }, backgroundSize: { width: 12, height: 12 }, dirKeys: [["top", "Top"], ["right", "Right"], ["bottom", "Bottom"], ["left", "Left"]], init: function(a2, i2) {
      var n2, t2, e2, o2, l2, r2, s2, u2, h2, p2 = O.mouseHoverAnchor, c2 = {};
      if (a2.element = O.pointAnchor.checkElement(i2.element), s2 = a2.element, !((u2 = s2.ownerDocument) && (h2 = u2.defaultView) && h2.HTMLElement && s2 instanceof h2.HTMLElement)) throw new Error("`element` must be HTML element");
      return p2.style.backgroundSize = p2.backgroundSize.width + "px " + p2.backgroundSize.height + "px", ["style", "hoverStyle"].forEach(function(e3) {
        var n3 = p2[e3];
        a2[e3] = Object.keys(n3).reduce(function(e4, t3) {
          return e4[t3] = n3[t3], e4;
        }, {});
      }), "inline" === (n2 = a2.element.ownerDocument.defaultView.getComputedStyle(a2.element, "")).display ? a2.style.display = "inline-block" : "none" === n2.display && (a2.style.display = "block"), O.mouseHoverAnchor.dirKeys.forEach(function(e3) {
        var t3 = e3[0], e3 = "padding" + e3[1];
        parseFloat(n2[e3]) < p2.padding[t3] && (a2.style[e3] = p2.padding[t3] + "px");
      }), a2.style.display && (e2 = a2.element.style.display, a2.element.style.display = a2.style.display), O.mouseHoverAnchor.dirKeys.forEach(function(e3) {
        e3 = "padding" + e3[1];
        a2.style[e3] && (c2[e3] = a2.element.style[e3], a2.element.style[e3] = a2.style[e3]);
      }), (s2 = a2.element.getBoundingClientRect()).height < p2.minHeight && (ie ? (h2 = p2.minHeight, "content-box" === n2.boxSizing ? h2 -= parseFloat(n2.borderTopWidth) + parseFloat(n2.borderBottomWidth) + parseFloat(n2.paddingTop) + parseFloat(n2.paddingBottom) : "padding-box" === n2.boxSizing && (h2 -= parseFloat(n2.borderTopWidth) + parseFloat(n2.borderBottomWidth)), a2.style.height = h2 + "px") : a2.style.height = parseFloat(n2.height) + (p2.minHeight - s2.height) + "px"), a2.style.backgroundPosition = re ? s2.width - p2.backgroundSize.width - p2.backgroundPosition.right + "px " + p2.backgroundPosition.top + "px" : "right " + p2.backgroundPosition.right + "px top " + p2.backgroundPosition.top + "px", a2.style.display && (a2.element.style.display = e2), O.mouseHoverAnchor.dirKeys.forEach(function(e3) {
        e3 = "padding" + e3[1];
        a2.style[e3] && (a2.element.style[e3] = c2[e3]);
      }), ["style", "hoverStyle"].forEach(function(e3) {
        var t3 = a2[e3], n3 = i2[e3];
        he(n3) && Object.keys(n3).forEach(function(e4) {
          "string" == typeof n3[e4] || pe(n3[e4]) ? t3[e4] = n3[e4] : null == n3[e4] && delete t3[e4];
        });
      }), "function" == typeof i2.onSwitch && (r2 = i2.onSwitch), i2.showEffectName && w[i2.showEffectName] && (a2.showEffectName = o2 = i2.showEffectName), l2 = i2.animOptions, a2.elmStyle = t2 = a2.element.style, a2.mouseenter = function(e3) {
        a2.hoverStyleSave = p2.getStyles(t2, Object.keys(a2.hoverStyle)), p2.setStyles(t2, a2.hoverStyle), a2.boundTargets.forEach(function(e4) {
          tt(e4.props, true, o2, l2);
        }), r2 && r2(e3);
      }, a2.mouseleave = function(e3) {
        p2.setStyles(t2, a2.hoverStyleSave), a2.boundTargets.forEach(function(e4) {
          tt(e4.props, false, o2, l2);
        }), r2 && r2(e3);
      }, true;
    }, bind: function(e2, t2) {
      var n2, a2, i2, o2, l2;
      return t2.props.svg ? O.mouseHoverAnchor.llShow(t2.props, false, e2.showEffectName) : ze(function() {
        O.mouseHoverAnchor.llShow(t2.props, false, e2.showEffectName);
      }), e2.enabled || (e2.styleSave = O.mouseHoverAnchor.getStyles(e2.elmStyle, Object.keys(e2.style)), O.mouseHoverAnchor.setStyles(e2.elmStyle, e2.style), e2.removeEventListener = (n2 = e2.element, a2 = e2.mouseenter, i2 = e2.mouseleave, "onmouseenter" in n2 && "onmouseleave" in n2 ? (n2.addEventListener("mouseenter", a2, false), n2.addEventListener("mouseleave", i2, false), function() {
        n2.removeEventListener("mouseenter", a2, false), n2.removeEventListener("mouseleave", i2, false);
      }) : (console.warn("mouseenter and mouseleave events polyfill is enabled."), n2.addEventListener("mouseover", o2 = function(e3) {
        e3.relatedTarget && (e3.relatedTarget === this || this.compareDocumentPosition(e3.relatedTarget) & Node.DOCUMENT_POSITION_CONTAINED_BY) || a2.apply(this, arguments);
      }), n2.addEventListener("mouseout", l2 = function(e3) {
        e3.relatedTarget && (e3.relatedTarget === this || this.compareDocumentPosition(e3.relatedTarget) & Node.DOCUMENT_POSITION_CONTAINED_BY) || i2.apply(this, arguments);
      }), function() {
        n2.removeEventListener("mouseover", o2, false), n2.removeEventListener("mouseout", l2, false);
      })), e2.enabled = true), true;
    }, unbind: function(e2, t2) {
      e2.enabled && e2.boundTargets.length <= 1 && (e2.removeEventListener(), O.mouseHoverAnchor.setStyles(e2.elmStyle, e2.styleSave), e2.enabled = false), O.mouseHoverAnchor.llShow(t2.props, true, e2.showEffectName);
    }, removeOption: function(e2, t2) {
      O.pointAnchor.removeOption(e2, t2);
    }, remove: function(t2) {
      t2.boundTargets.length && (console.error("LeaderLineAttachment was not unbound by remove"), t2.boundTargets.forEach(function(e2) {
        O.mouseHoverAnchor.unbind(t2, e2);
      }));
    }, getBBoxNest: function(e2, t2) {
      return Le(e2.element, t2.baseWindow);
    }, llShow: function(e2, t2, n2) {
      w[n2 || e2.curStats.show_effect].stop(e2, true, t2), e2.aplStats.show_on = t2;
    }, getStyles: function(n2, e2) {
      return e2.reduce(function(e3, t2) {
        return e3[t2] = n2[t2], e3;
      }, {});
    }, setStyles: function(t2, n2) {
      Object.keys(n2).forEach(function(e2) {
        t2[e2] = n2[e2];
      });
    } }, captionLabel: { type: "label", argOptions: [{ optionName: "text", type: "string" }], stats: { color: {}, x: {}, y: {} }, textStyleProps: ["fontFamily", "fontStyle", "fontVariant", "fontWeight", "fontStretch", "fontSize", "fontSizeAdjust", "kerning", "letterSpacing", "wordSpacing", "textDecoration"], init: function(l2, t2) {
      return "string" == typeof t2.text && (l2.text = t2.text.trim()), !!l2.text && ("string" == typeof t2.color && (l2.color = t2.color.trim()), l2.outlineColor = "string" == typeof t2.outlineColor ? t2.outlineColor.trim() : "#fff", Array.isArray(t2.offset) && pe(t2.offset[0]) && pe(t2.offset[1]) && (l2.offset = { x: t2.offset[0], y: t2.offset[1] }), pe(t2.lineOffset) && (l2.lineOffset = t2.lineOffset), O.captionLabel.textStyleProps.forEach(function(e2) {
        null != t2[e2] && (l2[e2] = t2[e2]);
      }), l2.updateColor = function(e2) {
        O.captionLabel.updateColor(l2, e2);
      }, l2.updateSocketXY = function(e2) {
        var t3, n2 = l2.curStats, a2 = l2.aplStats, i2 = e2.curStats, o2 = i2.position_socketXYSE[l2.socketIndex];
        null != o2.x && (l2.offset ? (n2.x = o2.x + l2.offset.x, n2.y = o2.y + l2.offset.y) : (t3 = l2.height / 2, e2 = Math.max(i2.attach_plugSideLenSE[l2.socketIndex] || 0, i2.line_strokeWidth / 2), i2 = i2.position_socketXYSE[l2.socketIndex ? 0 : 1], o2.socketId === A || o2.socketId === k ? (n2.x = o2.socketId === A ? o2.x - t3 - l2.width : o2.x + t3, n2.y = i2.y < o2.y ? o2.y + e2 + t3 : o2.y - e2 - t3 - l2.height) : (n2.x = i2.x < o2.x ? o2.x + e2 + t3 : o2.x - e2 - t3 - l2.width, n2.y = o2.socketId === b ? o2.y - t3 - l2.height : o2.y + t3)), Xe(l2, a2, "x", t3 = n2.x) && (l2.elmPosition.x.baseVal.getItem(0).value = t3), Xe(l2, a2, "y", t3 = n2.y) && (l2.elmPosition.y.baseVal.getItem(0).value = t3 + l2.height));
      }, l2.updatePath = function(e2) {
        var t3 = l2.curStats, n2 = l2.aplStats, e2 = e2.pathList.animVal || e2.pathList.baseVal;
        e2 && (e2 = O.captionLabel.getMidPoint(e2, l2.lineOffset), t3.x = e2.x - l2.width / 2, t3.y = e2.y - l2.height / 2, Xe(l2, n2, "x", e2 = t3.x) && (l2.elmPosition.x.baseVal.getItem(0).value = e2), Xe(l2, n2, "y", e2 = t3.y) && (l2.elmPosition.y.baseVal.getItem(0).value = e2 + l2.height));
      }, l2.updateShow = function(e2) {
        O.captionLabel.updateShow(l2, e2);
      }, re && (l2.adjustEdge = function(e2, t3) {
        var n2 = l2.curStats;
        null != n2.x && O.captionLabel.adjustEdge(t3, { x: n2.x, y: n2.y, width: l2.width, height: l2.height }, l2.strokeWidth / 2);
      }), true);
    }, updateColor: function(e2, t2) {
      var n2 = e2.curStats, a2 = e2.aplStats, t2 = t2.curStats;
      n2.color = t2 = e2.color || t2.line_color, Xe(e2, a2, "color", t2) && (e2.styleFill.fill = t2);
    }, updateShow: function(e2, t2) {
      t2 = true === t2.isShown;
      t2 !== e2.isShown && (e2.styleShow.visibility = t2 ? "" : "hidden", e2.isShown = t2);
    }, adjustEdge: function(e2, t2, n2) {
      n2 = { x1: t2.x - n2, y1: t2.y - n2, x2: t2.x + t2.width + n2, y2: t2.y + t2.height + n2 };
      n2.x1 < e2.x1 && (e2.x1 = n2.x1), n2.y1 < e2.y1 && (e2.y1 = n2.y1), n2.x2 > e2.x2 && (e2.x2 = n2.x2), n2.y2 > e2.y2 && (e2.y2 = n2.y2);
    }, newText: function(e2, t2, n2, a2, i2) {
      var o2, l2, r2 = t2.createElementNS(ae, "text");
      return r2.textContent = e2, [r2.x, r2.y].forEach(function(e3) {
        var t3 = n2.createSVGLength();
        t3.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PX, 0), e3.baseVal.initialize(t3);
      }), "boolean" != typeof h && (h = "paintOrder" in r2.style), i2 && !h ? (o2 = t2.createElementNS(ae, "defs"), r2.id = a2, o2.appendChild(r2), (l2 = (e2 = t2.createElementNS(ae, "g")).appendChild(t2.createElementNS(ae, "use"))).href.baseVal = "#" + a2, (t2 = e2.appendChild(t2.createElementNS(ae, "use"))).href.baseVal = "#" + a2, (l2 = l2.style).strokeLinejoin = "round", { elmPosition: r2, styleText: r2.style, styleFill: t2.style, styleStroke: l2, styleShow: e2.style, elmsAppend: [o2, e2] }) : (l2 = r2.style, i2 && (l2.strokeLinejoin = "round", l2.paintOrder = "stroke"), { elmPosition: r2, styleText: l2, styleFill: l2, styleStroke: i2 ? l2 : null, styleShow: l2, elmsAppend: [r2] });
    }, getMidPoint: function(e2, t2) {
      var n2, a2, i2 = Re(e2), o2 = i2.segsLen, i2 = i2.lenAll, l2 = -1, r2 = i2 / 2 + (t2 || 0);
      if (r2 <= 0) return 2 === (n2 = e2[0]).length ? Ve(n2[0], n2[1], 0) : Ne(n2[0], n2[1], n2[2], n2[3], 0);
      if (i2 <= r2) return 2 === (n2 = e2[e2.length - 1]).length ? Ve(n2[0], n2[1], 1) : Ne(n2[0], n2[1], n2[2], n2[3], 1);
      for (a2 = []; r2 > o2[++l2]; ) a2.push(e2[l2]), r2 -= o2[l2];
      return 2 === (n2 = e2[l2]).length ? Ve(n2[0], n2[1], r2 / o2[l2]) : Ne(n2[0], n2[1], n2[2], n2[3], We(n2[0], n2[1], n2[2], n2[3], r2));
    }, initSvg: function(t2, n2) {
      var e2, a2, i2 = O.captionLabel.newText(t2.text, n2.baseWindow.document, n2.svg, C + "-captionLabel-" + t2._id, t2.outlineColor);
      ["elmPosition", "styleFill", "styleShow", "elmsAppend"].forEach(function(e3) {
        t2[e3] = i2[e3];
      }), t2.isShown = false, t2.styleShow.visibility = "hidden", O.captionLabel.textStyleProps.forEach(function(e3) {
        null != t2[e3] && (i2.styleText[e3] = t2[e3]);
      }), i2.elmsAppend.forEach(function(e3) {
        n2.svg.appendChild(e3);
      }), e2 = i2.elmPosition.getBBox(), t2.width = e2.width, t2.height = e2.height, t2.outlineColor && (a2 = e2.height / 9, i2.styleStroke.strokeWidth = (a2 = 10 < a2 ? 10 : a2 < 2 ? 2 : a2) + "px", i2.styleStroke.stroke = t2.outlineColor), t2.strokeWidth = a2 || 0, Ye(t2.aplStats, O.captionLabel.stats), t2.updateColor(n2), t2.refSocketXY ? t2.updateSocketXY(n2) : t2.updatePath(n2), re && $e(n2, {}), t2.updateShow(n2);
    }, bind: function(e2, t2) {
      var n2 = t2.props;
      return e2.color || Ge(n2, "cur_line_color", e2.updateColor), (e2.refSocketXY = "startLabel" === t2.optionName || "endLabel" === t2.optionName) ? (e2.socketIndex = "startLabel" === t2.optionName ? 0 : 1, Ge(n2, "apl_position", e2.updateSocketXY), e2.offset || (Ge(n2, "cur_attach_plugSideLenSE", e2.updateSocketXY), Ge(n2, "cur_line_strokeWidth", e2.updateSocketXY))) : Ge(n2, "apl_path", e2.updatePath), Ge(n2, "svgShow", e2.updateShow), re && Ge(n2, "new_edge4viewBox", e2.adjustEdge), O.captionLabel.initSvg(e2, n2), true;
    }, unbind: function(e2, t2) {
      var n2 = t2.props;
      e2.elmsAppend && (e2.elmsAppend.forEach(function(e3) {
        n2.svg.removeChild(e3);
      }), e2.elmPosition = e2.styleFill = e2.styleShow = e2.elmsAppend = null), Ye(e2.curStats, O.captionLabel.stats), Ye(e2.aplStats, O.captionLabel.stats), e2.color || De(n2, "cur_line_color", e2.updateColor), e2.refSocketXY ? (De(n2, "apl_position", e2.updateSocketXY), e2.offset || (De(n2, "cur_attach_plugSideLenSE", e2.updateSocketXY), De(n2, "cur_line_strokeWidth", e2.updateSocketXY))) : De(n2, "apl_path", e2.updatePath), De(n2, "svgShow", e2.updateShow), re && (De(n2, "new_edge4viewBox", e2.adjustEdge), $e(n2, {}));
    }, removeOption: function(e2, t2) {
      var n2 = t2.props, a2 = {};
      a2[t2.optionName] = "", it(n2, a2);
    }, remove: function(t2) {
      t2.boundTargets.length && (console.error("LeaderLineAttachment was not unbound by remove"), t2.boundTargets.forEach(function(e2) {
        O.captionLabel.unbind(t2, e2);
      }));
    } }, pathLabel: { type: "label", argOptions: [{ optionName: "text", type: "string" }], stats: { color: {}, startOffset: {}, pathData: {} }, init: function(l2, t2) {
      return "string" == typeof t2.text && (l2.text = t2.text.trim()), !!l2.text && ("string" == typeof t2.color && (l2.color = t2.color.trim()), l2.outlineColor = "string" == typeof t2.outlineColor ? t2.outlineColor.trim() : "#fff", pe(t2.lineOffset) && (l2.lineOffset = t2.lineOffset), O.captionLabel.textStyleProps.forEach(function(e2) {
        null != t2[e2] && (l2[e2] = t2[e2]);
      }), l2.updateColor = function(e2) {
        O.captionLabel.updateColor(l2, e2);
      }, l2.updatePath = function(e2) {
        var t3 = l2.curStats, n2 = l2.aplStats, a2 = e2.curStats, i2 = e2.pathList.animVal || e2.pathList.baseVal;
        i2 && (t3.pathData = a2 = O.pathLabel.getOffsetPathData(i2, a2.line_strokeWidth / 2 + l2.strokeWidth / 2 + l2.height / 4, 1.25 * l2.height), Fe(a2, n2.pathData) && (l2.elmPath.setPathData(a2), n2.pathData = a2, l2.bBox = l2.elmPosition.getBBox(), l2.updateStartOffset(e2)));
      }, l2.updateStartOffset = function(e2) {
        var i2, t3, n2 = l2.curStats, a2 = l2.aplStats, o2 = e2.curStats;
        n2.pathData && (2 === l2.semIndex && !l2.lineOffset || (t3 = n2.pathData.reduce(function(e3, t4) {
          var n3, a3 = t4.values;
          switch (t4.type) {
            case "M":
              i2 = { x: a3[0], y: a3[1] };
              break;
            case "L":
              n3 = { x: a3[0], y: a3[1] }, i2 && (e3 += Ae(i2, n3)), i2 = n3;
              break;
            case "C":
              n3 = { x: a3[4], y: a3[5] }, i2 && (e3 += Te(i2, { x: a3[0], y: a3[1] }, { x: a3[2], y: a3[3] }, n3)), i2 = n3;
          }
          return e3;
        }, 0), e2 = 0 === l2.semIndex ? 0 : 1 === l2.semIndex ? t3 : t3 / 2, 2 !== l2.semIndex && (o2 = Math.max(o2.attach_plugBackLenSE[l2.semIndex] || 0, o2.line_strokeWidth / 2) + l2.strokeWidth / 2 + l2.height / 4, e2 = (e2 += 0 === l2.semIndex ? o2 : -o2) < 0 ? 0 : t3 < e2 ? t3 : e2), l2.lineOffset && (e2 = (e2 += l2.lineOffset) < 0 ? 0 : t3 < e2 ? t3 : e2), n2.startOffset = e2, Xe(l2, a2, "startOffset", e2) && (l2.elmOffset.startOffset.baseVal.value = e2)));
      }, l2.updateShow = function(e2) {
        O.captionLabel.updateShow(l2, e2);
      }, re && (l2.adjustEdge = function(e2, t3) {
        l2.bBox && O.captionLabel.adjustEdge(t3, l2.bBox, l2.strokeWidth / 2);
      }), true);
    }, getOffsetPathData: function(e2, c2, n2) {
      var d2, a2, f2 = [];
      function y2(e3, t2) {
        return Math.abs(e3.x - t2.x) < 3 && Math.abs(e3.y - t2.y) < 3;
      }
      return e2.forEach(function(e3) {
        var t2, n3, a3, i2, o2, l2, r2, s2, u2, h2, p2;
        2 === e3.length ? (s2 = e3[0], u2 = e3[1], h2 = c2, p2 = Math.atan2(s2.y - u2.y, u2.x - s2.x) + 0.5 * Math.PI, t2 = [{ x: s2.x + Math.cos(p2) * h2, y: s2.y + Math.sin(p2) * h2 * -1 }, { x: u2.x + Math.cos(p2) * h2, y: u2.y + Math.sin(p2) * h2 * -1 }], d2 ? (a3 = d2.points, 0 <= (r2 = Math.atan2(a3[1].y - a3[0].y, a3[0].x - a3[1].x) - Math.atan2(e3[0].y - e3[1].y, e3[1].x - e3[0].x)) && r2 <= Math.PI ? n3 = { type: "line", points: t2, inside: true } : (o2 = Pe(a3[0], a3[1], c2), i2 = Pe(t2[1], t2[0], c2), l2 = a3[0], s2 = t2[1], p2 = (u2 = o2).x - l2.x, h2 = u2.y - l2.y, r2 = s2.x - i2.x, u2 = s2.y - i2.y, s2 = (-h2 * (l2.x - i2.x) + p2 * (l2.y - i2.y)) / (-r2 * h2 + p2 * u2), u2 = (r2 * (l2.y - i2.y) - u2 * (l2.x - i2.x)) / (-r2 * h2 + p2 * u2), n3 = (h2 = 0 <= s2 && s2 <= 1 && 0 <= u2 && u2 <= 1 ? { x: l2.x + u2 * p2, y: l2.y + u2 * h2 } : null) ? { type: "line", points: [a3[1] = h2, t2[1]] } : (a3[1] = y2(i2, o2) ? i2 : o2, { type: "line", points: [i2, t2[1]] }), d2.len = Ae(a3[0], a3[1]))) : n3 = { type: "line", points: t2 }, n3.len = Ae(n3.points[0], n3.points[1]), f2.push(d2 = n3)) : (f2.push({ type: "cubic", points: (function(e4, t3, n4, a4, i3, o3) {
          for (var l3, r3, s3 = Te(e4, t3, n4, a4) / o3, u3 = 1 / (o3 < i3 ? i3 / o3 * s3 : s3), h3 = [], p3 = 0; r3 = (90 - (l3 = Ne(e4, t3, n4, a4, p3)).angle) * (Math.PI / 180), h3.push({ x: l3.x + Math.cos(r3) * i3, y: l3.y + Math.sin(r3) * i3 * -1 }), !(1 <= p3); ) 1 < (p3 += u3) && (p3 = 1);
          return h3;
        })(e3[0], e3[1], e3[2], e3[3], c2, 16) }), d2 = null);
      }), d2 = null, f2.forEach(function(e3) {
        var t2;
        d2 = "line" === e3.type ? (e3.inside && (d2.len > c2 ? ((t2 = d2.points)[1] = Pe(t2[0], t2[1], -c2), d2.len = Ae(t2[0], t2[1])) : (d2.points = null, d2.len = 0), e3.len > c2 + n2 ? ((t2 = e3.points)[0] = Pe(t2[1], t2[0], -(c2 + n2)), e3.len = Ae(t2[0], t2[1])) : (e3.points = null, e3.len = 0)), e3) : null;
      }), f2.reduce(function(t2, e3) {
        var n3 = e3.points;
        return n3 && (a2 && y2(n3[0], a2) || t2.push({ type: "M", values: [n3[0].x, n3[0].y] }), "line" === e3.type ? t2.push({ type: "L", values: [n3[1].x, n3[1].y] }) : (n3.shift(), n3.forEach(function(e4) {
          t2.push({ type: "L", values: [e4.x, e4.y] });
        })), a2 = n3[n3.length - 1]), t2;
      }, []);
    }, newText: function(e2, t2, n2, a2) {
      var i2, o2, l2, r2, s2 = t2.createElementNS(ae, "defs"), u2 = s2.appendChild(t2.createElementNS(ae, "path"));
      return u2.id = i2 = n2 + "-path", (l2 = (o2 = t2.createElementNS(ae, "text")).appendChild(t2.createElementNS(ae, "textPath"))).href.baseVal = "#" + i2, l2.startOffset.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PX, 0), l2.textContent = e2, "boolean" != typeof h && (h = "paintOrder" in o2.style), a2 && !h ? (o2.id = e2 = n2 + "-text", s2.appendChild(o2), (r2 = (n2 = t2.createElementNS(ae, "g")).appendChild(t2.createElementNS(ae, "use"))).href.baseVal = "#" + e2, (t2 = n2.appendChild(t2.createElementNS(ae, "use"))).href.baseVal = "#" + e2, (r2 = r2.style).strokeLinejoin = "round", { elmPosition: o2, elmPath: u2, elmOffset: l2, styleText: o2.style, styleFill: t2.style, styleStroke: r2, styleShow: n2.style, elmsAppend: [s2, n2] }) : (r2 = o2.style, a2 && (r2.strokeLinejoin = "round", r2.paintOrder = "stroke"), { elmPosition: o2, elmPath: u2, elmOffset: l2, styleText: r2, styleFill: r2, styleStroke: a2 ? r2 : null, styleShow: r2, elmsAppend: [s2, o2] });
    }, initSvg: function(t2, n2) {
      var e2, a2, i2, o2 = O.pathLabel.newText(t2.text, n2.baseWindow.document, C + "-pathLabel-" + t2._id, t2.outlineColor);
      ["elmPosition", "elmPath", "elmOffset", "styleFill", "styleShow", "elmsAppend"].forEach(function(e3) {
        t2[e3] = o2[e3];
      }), t2.isShown = false, t2.styleShow.visibility = "hidden", O.captionLabel.textStyleProps.forEach(function(e3) {
        null != t2[e3] && (o2.styleText[e3] = t2[e3]);
      }), o2.elmsAppend.forEach(function(e3) {
        n2.svg.appendChild(e3);
      }), o2.elmPath.setPathData([{ type: "M", values: [0, 100] }, { type: "h", values: [100] }]), le && (i2 = o2.elmOffset.href.baseVal, o2.elmOffset.href.baseVal = ""), e2 = o2.elmPosition.getBBox(), le && (o2.elmOffset.href.baseVal = i2), o2.styleText.textAnchor = ["start", "end", "middle"][t2.semIndex], 2 !== t2.semIndex || t2.lineOffset || o2.elmOffset.startOffset.baseVal.newValueSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_PERCENTAGE, 50), t2.height = e2.height, t2.outlineColor && (a2 = e2.height / 9, o2.styleStroke.strokeWidth = (a2 = 10 < a2 ? 10 : a2 < 2 ? 2 : a2) + "px", o2.styleStroke.stroke = t2.outlineColor), t2.strokeWidth = a2 || 0, Ye(t2.aplStats, O.pathLabel.stats), t2.updateColor(n2), t2.updatePath(n2), t2.updateStartOffset(n2), re && $e(n2, {}), t2.updateShow(n2);
    }, bind: function(e2, t2) {
      var n2 = t2.props;
      return e2.color || Ge(n2, "cur_line_color", e2.updateColor), Ge(n2, "cur_line_strokeWidth", e2.updatePath), Ge(n2, "apl_path", e2.updatePath), e2.semIndex = "startLabel" === t2.optionName ? 0 : "endLabel" === t2.optionName ? 1 : 2, 2 === e2.semIndex && !e2.lineOffset || Ge(n2, "cur_attach_plugBackLenSE", e2.updateStartOffset), Ge(n2, "svgShow", e2.updateShow), re && Ge(n2, "new_edge4viewBox", e2.adjustEdge), O.pathLabel.initSvg(e2, n2), true;
    }, unbind: function(e2, t2) {
      var n2 = t2.props;
      e2.elmsAppend && (e2.elmsAppend.forEach(function(e3) {
        n2.svg.removeChild(e3);
      }), e2.elmPosition = e2.elmPath = e2.elmOffset = e2.styleFill = e2.styleShow = e2.elmsAppend = null), Ye(e2.curStats, O.pathLabel.stats), Ye(e2.aplStats, O.pathLabel.stats), e2.color || De(n2, "cur_line_color", e2.updateColor), De(n2, "cur_line_strokeWidth", e2.updatePath), De(n2, "apl_path", e2.updatePath), 2 === e2.semIndex && !e2.lineOffset || De(n2, "cur_attach_plugBackLenSE", e2.updateStartOffset), De(n2, "svgShow", e2.updateShow), re && (De(n2, "new_edge4viewBox", e2.adjustEdge), $e(n2, {}));
    }, removeOption: function(e2, t2) {
      var n2 = t2.props, a2 = {};
      a2[t2.optionName] = "", it(n2, a2);
    }, remove: function(t2) {
      t2.boundTargets.length && (console.error("LeaderLineAttachment was not unbound by remove"), t2.boundTargets.forEach(function(e2) {
        O.pathLabel.unbind(t2, e2);
      }));
    } } }, Object.keys(O).forEach(function(e2) {
      ot[e2] = function() {
        return new M(O[e2], Array.prototype.slice.call(arguments));
      };
    }), ot.S = S, ot.Se = Se, ot.$e = $e, ot;
  })({});
  var LeaderLine_default = LeaderLine;

  // node_modules/linkerline/src/LinkerLineChain/LinkerLineChain.js
  var LinkerLineChain = class {
    #nodes;
    #linked = false;
    #partiallyLinked = false;
    #linkingDuration;
    #focusIndex;
    #linkTimeout = null;
    #onLinkChange = null;
    #lineOptions = null;
    constructor(nodes, options) {
      const { linkingDuration = 500, lineOptions, onLinkChange } = options || {};
      this.#nodes = nodes;
      this.#lineOptions = lineOptions;
      this.#onLinkChange = typeof onLinkChange === "function" && onLinkChange;
      this.#linkingDuration = Number(linkingDuration);
      const linked = this.#linked = Boolean(options.linked);
      this.#partiallyLinked = linked;
      let i = -1;
      const maxi = nodes.length - 2;
      this.#focusIndex = linked ? maxi : 0;
      while (i < maxi) {
        i++;
        const start2 = nodes[i], end = nodes[i + 1];
        const line = new LinkerLine({
          ...lineOptions,
          start: start2,
          end,
          hidden: !this.#linked
        });
        Object.defineProperty(start2, "outLine", { get: () => line });
        Object.defineProperty(end, "inLine", { get: () => line });
      }
      statics.chains.push(this);
    }
    link() {
      if (!this.linked) {
        const nodes = this.#nodes;
        const showLine = () => {
          const nodeCount = nodes.length;
          const maxIndex = nodeCount - 2;
          if (this.#focusIndex <= maxIndex) {
            const line = nodes[this.#focusIndex].outLine;
            clearTimeout(this.#linkTimeout);
            line.show("draw", { duration: this.#linkingDuration });
            this.#partiallyLinked = true;
            this.#linkTimeout = setTimeout(() => {
              const onLinkChange = this.#onLinkChange;
              this.#focusIndex++;
              showLine();
              onLinkChange && onLinkChange({
                startNode: line.start,
                endNode: line.end,
                line,
                nodesLinked: true,
                hopIndex: this.#focusIndex - (this.#linked ? 0 : 1)
              });
            }, this.#linkingDuration);
          } else {
            this.#focusIndex--;
            this.#linked = true;
          }
        };
        showLine();
      }
    }
    unlink() {
      if (this.partiallyLinked) {
        const nodes = this.#nodes;
        const hideLine = () => {
          if (this.#focusIndex > -1) {
            const line = nodes[this.#focusIndex].outLine;
            clearTimeout(this.#linkTimeout);
            this.#linked = false;
            line.hide("draw", { duration: this.#linkingDuration });
            this.#linkTimeout = setTimeout(() => {
              const onLinkChange = this.#onLinkChange;
              this.#focusIndex--;
              const firstReached = this.#focusIndex < 0;
              hideLine();
              onLinkChange && onLinkChange({
                startNode: line.start,
                endNode: line.end,
                line,
                nodesLinked: false,
                hopIndex: this.#focusIndex + (firstReached ? 0 : 1)
              });
            }, this.#linkingDuration);
          } else {
            this.#focusIndex++;
            this.#partiallyLinked = false;
          }
        };
        hideLine();
      }
    }
    get nodes() {
      return [...this.#nodes];
    }
    get linked() {
      return this.#linked;
    }
    get partiallyLinked() {
      return this.#partiallyLinked;
    }
    get lines() {
      const lines = [];
      const nodes = this.#nodes, { length } = nodes;
      for (let i = 1; i < length; i++) {
        lines.push(nodes[i].inLine);
      }
      return lines;
    }
    unshiftNode(node) {
      if (node instanceof HTMLElement) {
        const nodes = this.#nodes;
        if (nodes.every(($) => $ !== node)) {
          const end = nodes.at(0);
          nodes.unshift(node);
          const line = new LinkerLine({
            ...this.#lineOptions,
            start: node,
            end,
            hidden: true
          });
          Object.defineProperty(node, "outLine", { get: () => line });
          Object.defineProperty(end, "inLine", { get: () => line });
          if (this.#partiallyLinked) {
            this.#focusIndex++;
            const onLinkChange = this.#onLinkChange;
            line.show("draw", { duration: this.#linkingDuration });
            onLinkChange && onLinkChange({
              startNode: line.start,
              endNode: line.end,
              line,
              nodesLinked: true,
              hopIndex: 0
            });
          }
          ;
        }
      } else throw new Error("LinkerLine chain node must be an HTML element");
    }
    pushNode(node) {
      if (node instanceof HTMLElement) {
        const nodes = this.#nodes;
        if (nodes.every(($) => $ !== node)) {
          const start2 = nodes.at(-1);
          nodes.push(node);
          const line = new LinkerLine({
            ...this.#lineOptions,
            start: start2,
            end: node,
            hidden: true
          });
          Object.defineProperty(start2, "outLine", { get: () => line });
          Object.defineProperty(node, "inLine", { get: () => line });
          if (this.#linked) {
            this.#linked = false;
            this.#focusIndex++;
            this.link();
          }
          ;
        }
      } else throw new Error("LinkerLine chain node must be an HTML element");
    }
    static getLineChain(line) {
      if (line instanceof LinkerLine) {
        const { chains } = statics, chainCount = chains.length;
        let i = 0;
        while (i < chainCount) {
          const chain = chains[i];
          let j2 = 1;
          const { nodes } = chain, nodeCount = nodes.length;
          while (j2 < nodeCount) {
            if (line === nodes[j2].inLine) return chain;
            j2++;
          }
          i++;
        }
        return null;
      } else return null;
    }
  };
  var statics = {
    chains: []
  };

  // node_modules/linkerline/src/DefinePlug.js
  function DefinePlug_default(options) {
    const { name } = options;
    if (!name) throw new Error("Plug name is required");
    else if (LeaderLine_default.names[name]) throw new Error(`Plug "${name}" already defined`);
    else {
      let defroot = document.body.querySelector(":scope>#linker-line-defs");
      if (!defroot) {
        const start2 = document.body.appendChild(document.createElement("div"));
        const end = document.body.appendChild(document.createElement("div"));
        new LeaderLine_default({ start: start2, end }).remove();
        start2.remove();
        end.remove();
        defroot = document.body.querySelector(":scope>#linker-line-defs");
      }
      const defsEl = defroot.querySelector(":scope>defs");
      if ("shape" in options) defineShapePlug(defsEl, options);
      else if ("svg" in options) defineSvgPlug(defsEl, options);
      else if ("src" in options) defineSrcPlug(defsEl, options);
      else throw new Error("invalid custom plug definition object");
    }
  }
  var statics2 = {
    shapes: ["rect", "ellipse"]
  };
  var setLinePlugStyle = (linkerline) => {
    const { element } = linkerline, { plugs } = LeaderLine_default;
    [linkerline.startPlug, linkerline.endPlug].forEach((plugname, i) => {
      const definition = plugs[plugname];
      if (definition?.withsvg) {
        const useEl = element.querySelector(`[id$=plug-marker-${i}] use[href]`);
        if (useEl) {
          useEl.style.stroke = useEl.style.fill || linkerline[(i ? "end" : "start") + "PlugColor"] || linkerline.color || "black";
          useEl.style.strokeWidth = (linkerline.size || 4) / 2;
        }
      }
    });
  };
  var defineSrcPlug = (defsEl, options) => {
    const { src } = options;
    if (typeof src === "string") {
      const groupEl = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const imageEl = document.createElementNS("http://www.w3.org/2000/svg", "image");
      const { width = 24, height = 24 } = options;
      imageEl.setAttribute("width", width);
      imageEl.setAttribute("height", height);
      imageEl.setAttribute("href", src);
      groupEl.appendChild(imageEl);
      defsEl.appendChild(groupEl);
      groupEl.setAttribute("transform", `translate(-${width / 2},-${height / 2})`);
      const { elmId } = registerPlug({
        ...options,
        width,
        height,
        withsvg: true
      });
      groupEl.id = elmId;
    } else throw new Error(`Property "src" should be of type string`);
  };
  var defineSvgPlug = (defsEl, options) => {
    let { svg } = options;
    if (typeof svg === "function") svg = svg("inherit", "inherit");
    if (typeof svg === "string") {
      const groupEl = document.createElementNS("http://www.w3.org/2000/svg", "g");
      groupEl.innerHTML = svg;
      defsEl.appendChild(groupEl);
      const svgEl = groupEl.querySelector(":scope>svg");
      const width = options.width || svgEl.width.baseVal.value;
      const height = options.height || svgEl.height.baseVal.value;
      svgEl.setAttribute("width", width);
      svgEl.setAttribute("height", height);
      groupEl.setAttribute("transform", `translate(-${width / 2},-${height / 2})`);
      const { elmId } = registerPlug({
        ...options,
        width,
        height,
        withsvg: true
      });
      groupEl.id = elmId;
    } else throw new Error(`Property "svg" should be of type string or a function that returns a string`);
  };
  var defineShapePlug = (defsEl, options) => {
    const { shape } = options;
    if (statics2.shapes.includes(shape)) {
      const { width = 0, height = 0 } = options;
      options.width = width;
      options.height = height;
      const { elmId } = registerPlug(options);
      const element = document.createElementNS("http://www.w3.org/2000/svg", shape);
      element.id = elmId;
      defsEl.appendChild(element);
      if (shape === "rect") {
        element.setAttribute("x", -width / 2);
        element.setAttribute("y", -height / 2);
        element.setAttribute("width", width);
        element.setAttribute("height", height);
      } else if (shape === "ellipse") {
        element.setAttribute("cx", 0);
        element.setAttribute("cy", 0);
        element.setAttribute("rx", width / 2);
        element.setAttribute("ry", height / 2);
      }
    } else throw new Error(`shape should be one of: ${statics2.shapes.toString()}`);
  };
  var registerPlug = (options) => {
    const { name, width, height, margin, rotatable = true } = options;
    const innerRadius = Math.max(width, height) / 2;
    const plugProps = {
      elmId: `linker-line-${name}`,
      bBox: {
        width,
        height,
        top: -height / 2,
        left: -width / 2,
        right: width / 2,
        bottom: height / 2
      },
      widthR: width / 4,
      heightR: height / 4,
      bCircle: innerRadius,
      sideLen: innerRadius,
      backLen: innerRadius,
      overhead: typeof margin === "number" && margin,
      outlineBase: 2,
      outlineMax: 1.5,
      noRotate: !rotatable,
      withsvg: options.withsvg
    };
    LeaderLine_default.plugs[name] = plugProps;
    LeaderLine_default.names[name] = name;
    return plugProps;
  };

  // node_modules/linkerline/src/index.js
  var LinkerLine = class extends LeaderLine_default {
    #element;
    #hidden = false;
    constructor(props) {
      props.ee = Math.max(Number(props.minGridLength), 1) || 40;
      props.hide = Boolean(props.hidden);
      super(props);
      this.#hidden = props.hide;
      const { id } = this;
      statics3.linemap[id] = this;
      this.#element = LeaderLine_default.Se[id].svg;
      this.#element.style.willChange = "left,top";
      const { parent = this.end.parentNode } = props;
      if (parent instanceof HTMLElement) {
        if (getComputedStyle(parent).position === "static") {
          parent.style.position = "relative";
        }
        parent.appendChild(this.element);
        this.position();
        setLinePlugStyle(this);
      }
    }
    set dash(value) {
      toLeaderLineDash(value);
      super.dash = value;
    }
    position() {
      if (!(this.#hidden || this.removed)) {
        super.position();
        const { element } = this, parent = element.parentNode;
        const { left, top } = parent.getBoundingClientRect();
        const translateX = parent.scrollLeft - left - window.scrollX;
        const translateY = parent.scrollTop - top - window.scrollY;
        element.style.transform = `translate(${translateX}px,${translateY}px)`;
      }
    }
    show(effectName, options) {
      this.#hidden = false;
      toLeaderLineAnimationOptions(options);
      super.show(effectName, options);
      this.position();
    }
    hide(effectName, options) {
      this.#hidden = true;
      toLeaderLineAnimationOptions(options);
      super.hide(effectName, options);
    }
    remove() {
      if (!this.removed) {
        delete statics3.linemap[this.id];
        document.body.appendChild(this.element);
        super.remove();
      }
    }
    setOptions(options) {
      toLeaderLineDash(options.dash);
      super.setOptions(options);
      this.position();
    }
    get standalone() {
      return !LinkerLineChain.getLineChain(this);
    }
    get element() {
      return this.#element;
    }
    get id() {
      return this._id;
    }
    get hidden() {
      return this.#hidden;
    }
    get removed() {
      return !statics3.linemap[this.id];
    }
    get start() {
      return super.start;
    }
    get end() {
      return super.end;
    }
    get color() {
      return super.color;
    }
    get size() {
      return super.size;
    }
    static definePlug(options) {
      DefinePlug_default(options);
    }
    static positionAll() {
      const { linemap } = statics3;
      for (const lineId in linemap) {
        const line = linemap[lineId];
        line.start.isConnected && line.end.isConnected && line.position();
      }
    }
    static removeAll() {
      const { linemap } = statics3;
      for (const lineId in linemap) {
        const line = linemap[lineId];
        if (line.standalone) line.remove();
      }
    }
    static PointAnchor(element, options) {
      return LeaderLine_default.pointAnchor(element, options);
    }
    static AreaAnchor(element, options) {
      return LeaderLine_default.areaAnchor(element, options);
    }
    static MouseHoverAnchor(element, options) {
      if (options) {
        const { onToggle } = options;
        if (onToggle) {
          options.onSwitch = onToggle;
        }
        ;
        options.animOptions = toLeaderLineAnimationOptions(options.animation);
      }
      return LeaderLine_default.mouseHoverAnchor(element, options);
    }
    static Label(text, options) {
      const { on = "path" } = options || {};
      if (options) {
        const { offset } = options;
        if (typeof offset === "number") {
          options.offset = [offset, offset];
        }
        if (!options.outlineColor) {
          options.outlineColor = "transparent";
        }
        ;
      }
      const LeaderLineEntity = LeaderLine_default[on === "path" ? "pathLabel" : "captionLabel"];
      return LeaderLineEntity(text, options);
    }
    static get plugs() {
      return Object.keys(LeaderLine_default.plugs);
    }
    static get names() {
      return Object.keys(LeaderLine_default.names);
    }
    static Chain = LinkerLineChain;
    static getLineChain = LinkerLineChain.getLineChain;
  };
  var statics3 = {
    linemap: {}
  };
  window.addEventListener("resize", () => {
    requestAnimationFrame(LinkerLine.positionAll);
  }, false);
  var toLeaderLineDash = (dash) => {
    if (dash && typeof dash === "object") {
      toLeaderLineAnimationOptions(dash.animation);
      dash.len = dash.length;
      delete dash.length;
    }
  };
  var toLeaderLineAnimationOptions = (options) => {
    if (options && typeof options === "object") {
      options.timing = options.easing;
      delete options.easing;
    }
    ;
  };

  // app/javascript/controllers/email_adresse_relation_controller.js
  var email_adresse_relation_controller_default = class extends Controller {
    connect() {
      document.querySelectorAll("[data-points-to-target]").forEach((sourceTag) => {
        const targetEmailId = sourceTag.dataset.pointsToTarget;
        const relationClass = sourceTag.dataset.relationClass;
        const targetEmail = document.querySelector(`[data-target-email-id="${targetEmailId}"]`);
        if (targetEmail) {
          if (relationClass === "gleich_wie") {
            new LinkerLine({
              start: sourceTag,
              end: targetEmail,
              color: "rgba(143,141,83,0.7)",
              //use same color as in service_center_screen.scss .relation_tag_gleich_wie
              dash: { animation: false },
              startSocketGravity: 20,
              startSocket: "top",
              endSocket: "right",
              endPlug: "behind"
            });
          }
          if (relationClass === "alias_von") {
            new LinkerLine({
              start: sourceTag,
              end: targetEmail,
              color: "rgba(83,122,143,0.7)",
              //use same color as in service_center_screen.scss .relation_tag_alias_von
              dash: { animation: true },
              startSocket: "left",
              endSocket: "right"
            });
          }
          if (relationClass === "leitet_weiter") {
            new LinkerLine({
              start: sourceTag,
              end: targetEmail,
              color: "rgba(93, 117, 88, 0.7)",
              //use same color as in service_center_screen.scss .relation_tag_leitet_weiter
              dash: { animation: true },
              startSocketGravity: 20,
              startSocket: "auto",
              endSocket: "right"
            });
          }
          if (relationClass === "idpmail_calc") {
            new LinkerLine({
              start: sourceTag,
              end: targetEmail,
              color: "rgba(117, 106, 88, 0.7)",
              //use same color as in service_center_screen.scss .relation_tag_ist_fuer_idp_berechnet
              dash: { animation: false },
              startSocket: "bottom",
              endSocket: "right",
              endPlug: "behind"
            });
          }
        }
      });
    }
  };

  // app/javascript/controllers/email_settings/display_dot_controller.js
  var display_dot_controller_default = class extends Controller {
    connect() {
      console.log("Connecting stimulus display_dot controller.");
    }
    static targets = ["input", "dot"];
    checkInput() {
      if (this.inputTarget.value.trim() !== "") {
        this.dotTarget.style.display = "inline";
      } else {
        this.dotTarget.style.display = "none";
      }
    }
  };

  // app/javascript/controllers/email_settings/form_unsaved_controller.js
  var form_unsaved_controller_default = class extends Controller {
    // track which forms have unsaved changes
    dirtyForms = /* @__PURE__ */ new Set();
    static values = {
      abortConfirmDialogue: String
    };
    connect() {
      this.handleStreamRenderBound = this.handleStreamRender.bind(this);
      this.handleFrameLoadBound = this.handleFrameLoad.bind(this);
      this.handleBeforeCacheBound = this.clearAllDirty.bind(this);
      this.observeForms();
      document.addEventListener("turbo:before-stream-render", this.handleStreamRenderBound);
      this.element.addEventListener("turbo:frame-load", this.handleFrameLoadBound);
      document.addEventListener("turbo:before-cache", this.handleBeforeCacheBound);
    }
    disconnect() {
      document.removeEventListener("turbo:before-stream-render", this.handleStreamRenderBound);
      this.element.removeEventListener("turbo:frame-load", this.handleFrameLoadBound);
      document.removeEventListener("turbo:before-cache", this.handleBeforeCacheBound);
    }
    // mark all new forms (that aren’t already tagged) as "observed"
    observeForms(root = this.element) {
      root.querySelectorAll("form").forEach((form) => {
        if (form.dataset.formUnsavedObserved) return;
        form.dataset.formUnsavedObserved = "true";
        form.addEventListener("input", () => this.markDirty(form));
        form.addEventListener("change", () => this.markDirty(form));
      });
    }
    markDirty(form) {
      if (!this.dirtyForms.has(form)) {
        this.dirtyForms.add(form);
        this.updateAbortActions();
      }
    }
    markClean(form) {
      if (this.dirtyForms.delete(form)) {
        this.updateAbortActions();
      }
    }
    // add or remove data-confirm on your "abort" buttons/links
    updateAbortActions() {
      const hasDirty = this.dirtyForms.size > 0;
      const message = this.abortConfirmDialogueValue || "Are you sure?";
      document.querySelectorAll('[data-role="abort-action"]').forEach((el) => {
        if (hasDirty) {
          el.setAttribute("data-confirm", message);
        } else {
          el.removeAttribute("data-confirm");
        }
      });
    }
    // when a Turbo Frame finishes loading, only re-scan inside that frame
    handleFrameLoad(event) {
      const frame = event.target;
      this.observeForms(frame);
    }
    // when a Turbo Stream is about to replace some part of the page:
    handleStreamRender(event) {
      const stream = event.target;
      if (stream.getAttribute("action") !== "replace") return;
      const targetId = stream.getAttribute("target");
      if (!targetId) return;
      const oldEl = document.getElementById(targetId);
      if (oldEl) {
        oldEl.querySelectorAll("form").forEach((form) => this.markClean(form));
      }
      requestAnimationFrame(() => {
        const newEl = document.getElementById(targetId);
        if (newEl) this.observeForms(newEl);
      });
    }
    // on Turbos before-cache, clear everything so that coming back via Back button
    // doesn’t pop up stale confirms (e.g. you change somtehing, click back, click forward and now
    // have stale dirtyForms saved)
    clearAllDirty() {
      this.dirtyForms.clear();
      this.updateAbortActions();
    }
  };

  // app/javascript/controllers/email_settings/idp_conditional_confirm_controller.js
  var idp_conditional_confirm_controller_default = class extends Controller {
    connect() {
      console.log("Connecting stimulus idp_conditional_confirm controller.");
    }
    static targets = ["email"];
    static values = {
      existingEmails: Array,
      confirmMessage: String
    };
    submit(event) {
      const idpEmail = this.emailTarget.value.trim().toLowerCase();
      const match = this.existingEmailsValue.some((email) => email.toLowerCase() === idpEmail);
      if (!match) {
        if (!window.confirm(this.confirmMessageValue)) {
          event.preventDefault();
        }
      }
    }
  };

  // app/javascript/controllers/email_settings/user_email_form_controller.js
  var user_email_form_controller_default = class extends Controller {
    static targets = ["fuerAlleFunktionen", "fuerEinzelneFunktionen", "fuerAlleFunktionenCheckbox", "einzelneFunktionCheckbox"];
    static values = { spamSettingComponentId: String };
    connect() {
      console.log("Connecting user_email_form controller.");
      this.fuerAlleFunktionenChanged();
    }
    fuerAlleFunktionenChanged() {
      if (this.hasFuerAlleFunktionenCheckboxTarget) {
        if (this.fuerAlleFunktionenCheckboxTarget.checked) {
          this.einzelneFunktionCheckboxTargets.forEach((cb) => {
            cb.checked = true;
            cb.disabled = true;
          });
        } else {
          this.einzelneFunktionCheckboxTargets.forEach((cb) => {
            cb.disabled = false;
          });
        }
      }
    }
  };

  // app/javascript/controllers/embedded_page_controller.js
  var embedded_page_controller_default = class extends Controller {
    static targets = ["iframe", "loadingIndicator", "statusRegion", "fallbackTemplate"];
    static values = {
      contentSelector: { type: String, default: "[data-tiss-embedded]" },
      loadTimeout: { type: Number, default: 15e3 }
    };
    connect() {
      if (this.pageLoaded()) {
        this.check();
      }
      this.fallbackTimer = setTimeout(() => this.showFallbackIfStillLoading(), this.loadTimeoutValue);
    }
    disconnect() {
      clearTimeout(this.fallbackTimer);
      this.resizeObserver?.disconnect();
    }
    // Runs after every page load in the iframe: first load, links, form posts.
    check() {
      if (this.showsInitialBlankPage()) {
        return;
      }
      this.resizeObserver?.disconnect();
      const content = this.findContent();
      if (content) {
        this.showContent(content);
      } else {
        this.showFallback();
      }
    }
    showContent(content) {
      this.loadingIndicatorTarget.hidden = true;
      this.iframeTarget.hidden = false;
      this.statusRegionTarget.replaceChildren();
      this.resizeObserver = new this.iframeTarget.contentWindow.ResizeObserver(() => this.resize());
      this.resizeObserver.observe(content);
      this.resize();
    }
    showFallbackIfStillLoading() {
      if (!this.loadingIndicatorTarget.hidden) {
        this.showFallback();
      }
    }
    showFallback() {
      this.loadingIndicatorTarget.hidden = true;
      this.iframeTarget.hidden = true;
      this.statusRegionTarget.replaceChildren(this.fallbackTemplateTarget.content.cloneNode(true));
    }
    // scrollHeight never gets smaller than the iframe itself (TISS CSS also sets
    // html { min-height: 100% }), so it is read while the iframe is 0px high: then it is
    // exactly the height of the page including all margins. Both steps run in the same
    // task, the browser paints only the final height.
    resize() {
      const iframe = this.iframeTarget;
      iframe.style.height = "0px";
      iframe.style.height = `${iframe.contentDocument.documentElement.scrollHeight}px`;
    }
    // contentDocument is null for the browser's own error pages (network error, framing
    // blocked), because they have a different origin.
    findContent() {
      return this.iframeTarget.contentDocument?.querySelector(this.contentSelectorValue);
    }
    // Before the first navigation the iframe contains an empty about:blank page.
    showsInitialBlankPage() {
      return this.iframeTarget.contentDocument?.URL === "about:blank";
    }
    pageLoaded() {
      const contentDocument = this.iframeTarget.contentDocument;
      if (!contentDocument) {
        return true;
      }
      return contentDocument.URL !== "about:blank" && contentDocument.readyState === "complete";
    }
  };

  // app/javascript/controllers/ernp_form_controller.js
  var ernp_form_controller_default = class extends Controller {
    static targets = ["address", "personal", "document", "hasAddress", "austria", "otherCountries"];
    connect() {
      console.log("Connecting stimulus ernp_form controller.");
      this.radioButton();
    }
    radioButton() {
      const hasAddress = this.hasAddressTargets.find((el) => el.checked)?.value;
      if (hasAddress) {
        this.addressTarget.removeAttribute("disabled");
        this.personalTarget.removeAttribute("disabled");
        if (hasAddress === "false") {
          this.documentTarget.removeAttribute("disabled");
          this.austriaTarget.setAttribute("hidden", true);
          this.austriaTarget.setAttribute("hidden", true);
          this.otherCountriesTarget.removeAttribute("hidden");
          this.otherCountriesTarget.querySelector("select").removeAttribute("disabled");
        } else {
          this.documentTarget.setAttribute("disabled", true);
          this.austriaTarget.removeAttribute("hidden");
          this.austriaTarget.querySelector("select").removeAttribute("disabled");
          this.otherCountriesTarget.setAttribute("hidden", true);
          this.otherCountriesTarget.querySelector("select").setAttribute("disabled", true);
        }
      } else {
        this.addressTarget.setAttribute("disabled", true);
        this.personalTarget.setAttribute("disabled", true);
      }
    }
  };

  // app/javascript/controllers/externe_leiter_controller.js
  var externe_leiter_controller_default = class extends Controller {
    static targets = ["input", "toggleButton"];
    connect() {
      if (!this.toggleButtonTarget.checked) {
        this.deaktiviere();
      }
    }
    deaktiviere() {
      $j(this.inputTargets).attr("disabled", true);
    }
    aktiviere() {
      $j(this.inputTargets).attr("disabled", false);
    }
    dispatchDeselectEvent() {
      const event = document.createEvent("HTMLEvents");
      event.initEvent("deselect", false, true);
      const radioButtons = document.getElementsByClassName("typ-radio");
      for (let button of radioButtons) {
        if (button.id !== this.toggleButtonTarget.id) {
          button.dispatchEvent(event);
        }
      }
    }
  };

  // app/javascript/controllers/filter/utils/request_helper.js
  var request_helper_default = {
    async readBody(response) {
      const body = await response.response.text();
      return this._read_body(body, response);
    },
    async readBodyJson(response) {
      const body = await response.response.json();
      return this._read_body(body, response);
    },
    async _read_body(body, response) {
      if (!response.ok) {
        console.error("Request failed with status", response.statusCode);
        console.error("Response from server:", body);
        return null;
      }
      return body;
    }
  };

  // app/javascript/controllers/filter/filter_controller.js
  var filter_controller_default2 = class extends Controller {
    static values = {
      controllerUrl: String,
      sessionId: String,
      method: String
    };
    static targets = [
      "baum",
      "container",
      "filterButton",
      "form",
      "notSavedHint",
      "operatorDropdown",
      "regelListe",
      "regelSelect"
    ];
    connect() {
    }
    formSubmitHandler() {
      const baumSerializierenEvent = new CustomEvent("baumSerializieren");
      this.baumTargets.forEach((baum) => {
        baum.dispatchEvent(baumSerializierenEvent);
      });
    }
    /**
     * Disable the filter buttons, to avoid race conditions. The filter gets slightly blurred
     * for user feedback.
     */
    filterChangeStarted() {
      this.containerTarget.classList.add("loading");
      this.operatorDropdownTargets.forEach((elem) => {
        elem.disabled = true;
      });
      this.filterButtonTargets.forEach((elem) => {
        elem.disabled = true;
        elem.classList.add("ui-button-disabled");
      });
      this.regelSelectTarget.disabled = true;
    }
    filterChangeEnded() {
      this.containerTarget.classList.remove("loading");
      this.operatorDropdownTargets.forEach((elem) => {
        elem.disabled = false;
      });
      this.filterButtonTargets.forEach((elem) => {
        elem.disabled = false;
        elem.classList.remove("ui-button-disabled");
      });
      this.regelSelectTarget.disabled = false;
    }
    filterChanged(e) {
      const filterVerandert = new CustomEvent("filterVeraendert", { bubbles: true });
      this.containerTarget.dispatchEvent(filterVerandert);
      this.notSavedHintTarget.classList.remove("hidden");
    }
    regelSelected() {
      const optionElement = this.getSelectedRegel(), regelId = optionElement.value;
      if (regelId === "") return;
      this.regelSelectTarget.value = "";
      this.regelSelectTarget.disabled = true;
      this.containerTarget.dispatchEvent(this.createFilterChangeStart("regelSelected"));
      this.createNewRegel(regelId).then((html) => {
        this.containerTarget.dispatchEvent(this.createFilterChangeEnd("regelSelected"));
        this.regelListeTarget.insertAdjacentHTML("beforeend", html);
        const canJoinWithOr = optionElement.dataset.canJoinWithOr;
        if (canJoinWithOr === "false") {
          optionElement.disabled = true;
        }
        this.regelSelectTarget.disabled = false;
        this.containerTarget.classList.remove("loading");
      });
    }
    regelGeloescht(e) {
      const regelName = e.detail.regelName, optionElement = this.regelSelectTarget.querySelector(`option[value=${regelName}]`);
      optionElement.disabled = false;
    }
    createFilterChangeStart(eventType) {
      return new CustomEvent("filterChangeStart", {
        bubbles: true,
        detail: { filterId: this.sessionIdValue, eventType }
      });
    }
    createFilterChangeEnd(eventType) {
      return new CustomEvent("filterChangeEnd", {
        bubbles: true,
        detail: { filterId: this.sessionIdValue, eventType }
      });
    }
    async createNewRegel(regelId) {
      const response = await post(this.routeEndpoint("filter_regel"), {
        body: { regel_name: regelId, session_id: this.sessionIdValue },
        responseKind: "text/html"
      });
      return request_helper_default.readBody(response);
    }
    routeEndpoint(object) {
      return `/${this.controllerUrlValue}/${object}`;
    }
    getSelectedRegel() {
      return this.regelSelectTarget.options[this.regelSelectTarget.selectedIndex];
    }
  };

  // app/javascript/controllers/filter/regel_controller.js
  var regel_controller_default = class extends Controller {
    static values = {
      controllerUrl: String,
      sessionId: String,
      method: String,
      regelName: String,
      inputType: String
    };
    static targets = ["inputContainer", "deleteButton", "operatorDropdown", "inputField", "container"];
    connect() {
    }
    get position() {
      const ulElement = this.containerTarget.parentElement;
      return Array.from(ulElement.children).indexOf(this.containerTarget);
    }
    deleteButtonClicked() {
      this.deleteButtonTarget.disabled = true;
      this.deleteButtonTarget.classList.add("loading", "ui-button-disabled");
      this.containerTarget.dispatchEvent(this.createFilterChangeStart("regelDelete"));
      this.deleteRegel().then((response) => {
        this.containerTarget.dispatchEvent(this.createFilterChangeEnd("regelDelete"));
        if (response === null) return;
        const regelGeloescht = new CustomEvent("regelGeloescht", {
          bubbles: true,
          detail: { regelName: this.regelNameValue, position: this.position }
        });
        const changeEvent = new Event("change", { bubbles: true });
        this.containerTarget.dispatchEvent(regelGeloescht);
        this.containerTarget.dispatchEvent(changeEvent);
        this.containerTarget.remove();
      });
    }
    createFilterChangeStart(eventType) {
      return new CustomEvent("filterChangeStart", {
        bubbles: true,
        detail: { regelName: this.regelNameValue, eventType }
      });
    }
    createFilterChangeEnd(eventType) {
      return new CustomEvent("filterChangeEnd", {
        bubbles: true,
        detail: { regelName: this.regelNameValue, eventType }
      });
    }
    inputValue(inputFieldTarget) {
      switch (this.inputTypeValue) {
        case "select_multi":
          return Array.from(inputFieldTarget.selectedOptions, (option) => option.value);
        case "checkbox":
          const selectedBoxes = [...this.inputContainerTarget.querySelectorAll('input[type="checkbox"]:checked')];
          return selectedBoxes.map((c) => c.value);
        case "radio":
          const selectedBox = this.inputContainerTarget.querySelector('input[type="radio"]:checked');
          return selectedBox.value;
        default:
          return inputFieldTarget.value;
      }
    }
    routeEndpoint(action) {
      return `/${this.controllerUrlValue}/filter_${action}`;
    }
    operatorSelected(e) {
      if (this.inputTypeValue === "baum") return;
      const operator = e.target.value;
      this.containerTarget.dispatchEvent(this.createFilterChangeStart("operatorSelect"));
      this.replaceInput(operator).then((html) => {
        this.containerTarget.dispatchEvent(this.createFilterChangeEnd("operatorSelect"));
        if (html === null) return;
        this.inputContainerTarget.innerHTML = html;
      });
    }
    async deleteRegel() {
      const response = await destroy(this.routeEndpoint("regel"), {
        responseKind: "json",
        headers: {
          Accept: "application/json"
        },
        body: {
          regel_name: this.regelNameValue,
          session_id: this.sessionIdValue,
          position: this.position
        }
      });
      return request_helper_default.readBodyJson(response);
    }
    async replaceInput(operator) {
      const body = {
        regel_name: this.regelNameValue,
        session_id: this.sessionIdValue,
        operator,
        position: this.position
      };
      body.wert = this.inputValue(this.inputFieldTargets[0]);
      if (this.inputFieldTargets.length === 2) {
        body.wert2 = this.inputValue(this.inputFieldTargets[1]);
      }
      const response = await put(this.routeEndpoint("input"), {
        body,
        responseKind: "text/html"
      });
      return request_helper_default.readBody(response);
    }
  };

  // app/javascript/controllers/fragebogen/ausfuellansicht_controller.js
  var ausfuellansicht_controller_default = class extends Controller {
    static targets = ["pflichtCheckboxGruppe"];
    fragebogenValidieren(event) {
      for (let i in this.pflichtCheckboxGruppeTargets) {
        const checkboxGruppe = $j(this.pflichtCheckboxGruppeTargets[i]), anzahlChecked = checkboxGruppe.find(".frage-input:checked").length;
        if (anzahlChecked <= 0) {
          event.preventDefault();
          const ersteCheckbox = $j(checkboxGruppe).find(".frage-input")[0];
          ersteCheckbox.setCustomValidity("W\xE4hlen Sie eine Antwortm\xF6glichkeit aus!");
          ersteCheckbox.reportValidity();
          ersteCheckbox.setCustomValidity("");
        }
      }
    }
  };

  // app/javascript/controllers/fragebogen/metadata.js
  var getFragebogenId = () => {
    return $j("#fragebogen").data("fragebogen--fragebogen-id");
  };
  var getReadonly = () => {
    const fragebogenDataSet = document.getElementById("fragebogen").dataset;
    return fragebogenDataSet["fragebogen-FragebogenReadonly"] === "true";
  };
  var ajaxPath = (action) => {
    const path2 = $j("#fragebogen").data("fragebogen--fragebogen-path");
    return `${path2}/${action}`;
  };
  var vorrigeFragezeile = (position) => {
    const tmp = $j(`.fragezeile[data-fragebogen--fragezeile-position=${position}]`);
    return tmp.prev(".fragezeile");
  };
  var naechsteFragezeile = (position) => {
    const tmp = $j(`.fragezeile[data-fragebogen--fragezeile-position=${position}]`);
    return tmp.next(".fragezeile");
  };

  // app/javascript/controllers/fragebogen/auswahl_antwortbereich_controller.js
  var auswahl_antwortbereich_controller_default = class extends Controller {
    static targets = ["keineMoeglichkeitAnzeige", "moeglichkeitListe", "moeglichkeitZeile"];
    get fragezeileId() {
      return this.data.get("fragezeileId");
    }
    get fragbarId() {
      return this.data.get("fragbarId");
    }
    neueMoeglichkeit(event) {
      $j.post(
        ajaxPath("neue_moeglichkeit"),
        {
          "fragezeile-id": this.fragezeileId,
          "fragebogen-id": getFragebogenId()
        },
        (html) => {
          $j(this.keineMoeglichkeitAnzeigeTarget).hide();
          const neueMoeglichkeit = $j(html);
          neueMoeglichkeit.hide();
          $j(this.moeglichkeitListeTarget).append(neueMoeglichkeit);
          neueMoeglichkeit.show("fast");
        }
      );
    }
    moeglichkeitLoeschen(event) {
      if (getReadonly())
        return;
      if (!confirm(TissI18n.t("js.fragebogen.moeglichkeit_loeschen_bestaetigung")))
        return;
      const moeglichkeitId = $j(event.target).data("moeglichkeit-id");
      $j.ajax(ajaxPath("moeglichkeit_loeschen"), {
        data: {
          "fragbar-id": this.fragbarId,
          "fragezeile-id": this.fragezeileId,
          "fragebogen-id": getFragebogenId(),
          "moeglichkeit-id": moeglichkeitId
        },
        dataType: "json",
        method: "DELETE",
        success: (data) => {
          const loeschendeElement = $j(`#moeglichkeit-${data["moeglichkeit-id"]}`);
          loeschendeElement.hide("slow", () => {
            loeschendeElement.remove();
            if (!this.hasMoeglichkeitZeileTarget) {
              $j(this.keineMoeglichkeitAnzeigeTarget).show();
            }
          });
        }
      });
    }
  };

  // app/javascript/controllers/fragebogen/fragebogen_controller.js
  var fragebogen_controller_default = class extends Controller {
    static targets = [
      "typDropdown",
      "fragezeilenContainer",
      "anzahlFragenAnzeige",
      "submitButton",
      "steuerElement",
      "neueFrageButton"
    ];
    get readonly() {
      return this.data.get("readonly") === "true";
    }
    set readonly(readonlyValue) {
      this.data.set("readonly", readonlyValue);
    }
    connect() {
      if (this.readonly)
        $j(this.steuerElementTargets).attr("disabled", "disabled");
    }
    get maxFragezeilen() {
      return Number.parseInt(this.data.get("maxFragezeilen"));
    }
    set maxFragezeilen(maxFragezeilenValue) {
      this.data.set("maxFragezeilen", maxFragezeilenValue);
    }
    get id() {
      return this.data.get("id");
    }
    get path() {
      return this.data.get("path");
    }
    get anzahlFragezeilen() {
      return Number.parseInt(this.data.get("anzahlFragezeilen"));
    }
    set anzahlFragezeilen(anzahlFragezeilenValue) {
      this.data.set("anzahlFragezeilen", anzahlFragezeilenValue);
      $j(this.anzahlFragenAnzeigeTarget).text(anzahlFragezeilenValue);
    }
    neueFrageZeile(event) {
      const frageTyp = this.typDropdownTarget.value;
      $j.post(ajaxPath("neue_fragezeile"), { "fragebogen-id": this.id, "frage-typ": frageTyp }, (html) => {
        const neueFragezeile = $j(html);
        neueFragezeile.hide();
        $j(this.fragezeilenContainerTarget).append(neueFragezeile);
        neueFragezeile.show("slow");
        this.anzahlFragezeilen += 1;
        $j(this.submitButtonTargets).attr("disabled", false);
        if (this.anzahlFragezeilen >= this.maxFragezeilen) {
          $j(this.neueFrageButtonTarget).attr("disabled", true);
        }
      });
    }
    fragezeileGeloescht(event) {
      this.anzahlFragezeilen -= 1;
      $j(this.neueFrageButtonTarget).attr("disabled", false);
      if (this.anzahlFragezeilen <= 0) {
        $j(this.submitButtonTargets).attr("disabled", true);
      }
    }
    readonlyStatusVeraendern(event) {
      const status = event.detail.readonly;
      this.readonly = status;
      $j(this.steuerElementTargets).attr("disabled", this.readonly);
    }
  };

  // app/javascript/controllers/fragebogen/fragezeile_controller.js
  var fragezeile_controller_default = class extends Controller {
    static targets = ["kontextHilfeCheckbox", "kontextHilfeArea"];
    get id() {
      return this.data.get("id");
    }
    get position() {
      return this.data.get("position");
    }
    fragezeileLoeschen() {
      if (!confirm(TissI18n.t("js.fragebogen.fragezeile_loeschen_bestaetigung")))
        return;
      $j.ajax(ajaxPath("fragezeile_loeschen"), {
        data: {
          "fragezeile-id": this.id,
          "fragebogen-id": getFragebogenId()
        },
        dataType: "json",
        method: "DELETE",
        success: (data) => {
          const geloeschtEvent = new Event("fragezeileGeloescht");
          this.element.dispatchEvent(geloeschtEvent);
          $j(this.element).hide("slow", () => {
            $j(this.element).remove();
          });
        }
      });
    }
    nachObenVerschieben() {
      if (getReadonly())
        return;
      const vorrige = vorrigeFragezeile(this.position);
      this.austauschen(vorrige, (data) => {
        $j(vorrige).insertAfter(this.element);
      });
    }
    nachUntenVerchieben() {
      if (getReadonly())
        return;
      const naechste = naechsteFragezeile(this.position);
      this.austauschen(naechste, (data) => {
        $j(naechste).insertBefore(this.element);
      });
    }
    kontextHilfeToggle() {
      const checked = $j(this.kontextHilfeCheckboxTarget).is(":checked");
      $j(this.kontextHilfeAreaTarget).prop("disabled", !checked);
      $j(this.kontextHilfeAreaTarget).prop("readonly", !checked);
    }
    austauschen(andereFragezeile, callback) {
      $j.post(
        ajaxPath("fragezeile_austauschen"),
        {
          "fragezeile-id-1": this.id,
          "fragezeile-id-2": andereFragezeile.data("fragebogen--fragezeile-id"),
          "fragebogen-id": getFragebogenId()
        },
        callback,
        "json"
      );
    }
  };

  // app/javascript/controllers/fragebogen/radio_fragezeile_controller.js
  var radio_fragezeile_controller_default = class extends Controller {
    static targets = ["radio"];
    get pflicht() {
      return this.data.get("pflicht") === "true";
    }
    connect() {
      if (this.pflicht) {
        $j(this.radioTarget).prop("checked", true);
      }
    }
    auswahlZuruecksetzen() {
      $j(this.radioTargets).prop("checked", false);
    }
  };

  // app/javascript/controllers/frame_scroll_controller.js
  var frame_scroll_controller_default = class extends Controller {
    static values = {
      default: { type: String, default: "top" }
    };
    connect() {
      this.beforeClick = this.beforeClick.bind(this);
      this.afterRender = this.afterRender.bind(this);
      this.scrollMode = this.defaultValue;
      document.addEventListener("turbo:click", this.beforeClick);
      this.element.addEventListener("turbo:frame-render", this.afterRender);
    }
    disconnect() {
      document.removeEventListener("turbo:click", this.beforeClick);
      this.element.removeEventListener("turbo:frame-render", this.afterRender);
    }
    beforeClick(event) {
      const link = event.target.closest("a");
      if (!link) return;
      const targetsThisFrame = link.dataset.turboFrame === this.element.id || this.element.contains(link);
      if (!targetsThisFrame) return;
      this.scrollMode = link.dataset.scrollToTop === "false" ? "none" : "top";
    }
    afterRender() {
      if (this.scrollMode !== "top") return;
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0 });
      });
      this.scrollMode = this.defaultValue;
    }
  };

  // app/javascript/controllers/gender_selector_component_controller.js
  var gender_selector_component_controller_default = class extends Controller {
    static values = {
      genderOptions: Array,
      writeProtection: Boolean
    };
    static targets = [
      "genderSelectionContainer",
      "salutationContainer"
    ];
    connect() {
      this.selectElement = this.genderSelectionContainerTarget.querySelector("select");
      this.toggleVisibility();
      this.selectElement.addEventListener("change", () => this.toggleVisibility());
    }
    toggleVisibility() {
      const radioButtons = this.salutationContainerTarget.querySelectorAll("input[type='radio']");
      const selectedValue = parseInt(this.selectElement.value, 10);
      if (this.genderOptionsValue.some((option) => option.id === selectedValue && option.anrede_frei_waehlbar)) {
        this.salutationContainerTarget.style.display = "block";
        radioButtons.forEach((radio) => {
          radio.disabled = this.writeProtectionValue;
        });
      } else {
        this.salutationContainerTarget.style.display = "none";
        radioButtons.forEach((radio) => {
          radio.disabled = true;
        });
      }
    }
  };

  // app/javascript/channels/cable.js
  var import_actioncable = __toESM(require_action_cable());
  var consumer2;
  var createChannel = (...args) => {
    if (!consumer2) {
      consumer2 = import_actioncable.default.createConsumer();
    }
    return consumer2.subscriptions.create(...args);
  };
  var cable_default = createChannel;

  // app/javascript/controllers/hello_controller.js
  var hello_controller_default = class extends Controller {
    connect() {
      this.initChannel();
    }
    initChannel() {
      cable_default({ channel: "HelloChannel" }, {
        connected() {
          console.log("Connected to channel");
        },
        received(data) {
          console.log(data);
        }
      });
    }
  };

  // node_modules/@github/hotkey/dist/index.js
  var Leaf = class {
    constructor(trie) {
      this.children = [];
      this.parent = trie;
    }
    delete(value) {
      const index = this.children.indexOf(value);
      if (index === -1)
        return false;
      this.children = this.children.slice(0, index).concat(this.children.slice(index + 1));
      if (this.children.length === 0) {
        this.parent.delete(this);
      }
      return true;
    }
    add(value) {
      this.children.push(value);
      return this;
    }
  };
  var RadixTrie = class _RadixTrie {
    constructor(trie) {
      this.parent = null;
      this.children = {};
      this.parent = trie || null;
    }
    get(edge) {
      return this.children[edge];
    }
    insert(edges) {
      let currentNode = this;
      for (let i = 0; i < edges.length; i += 1) {
        const edge = edges[i];
        let nextNode = currentNode.get(edge);
        if (i === edges.length - 1) {
          if (nextNode instanceof _RadixTrie) {
            currentNode.delete(nextNode);
            nextNode = null;
          }
          if (!nextNode) {
            nextNode = new Leaf(currentNode);
            currentNode.children[edge] = nextNode;
          }
          return nextNode;
        } else {
          if (nextNode instanceof Leaf)
            nextNode = null;
          if (!nextNode) {
            nextNode = new _RadixTrie(currentNode);
            currentNode.children[edge] = nextNode;
          }
        }
        currentNode = nextNode;
      }
      return currentNode;
    }
    delete(node) {
      for (const edge in this.children) {
        const currentNode = this.children[edge];
        if (currentNode === node) {
          const success = delete this.children[edge];
          if (Object.keys(this.children).length === 0 && this.parent) {
            this.parent.delete(this);
          }
          return success;
        }
      }
      return false;
    }
  };
  function isFormField(element) {
    if (!(element instanceof HTMLElement)) {
      return false;
    }
    const name = element.nodeName.toLowerCase();
    const type = (element.getAttribute("type") || "").toLowerCase();
    return name === "select" || name === "textarea" || name === "input" && type !== "submit" && type !== "reset" && type !== "checkbox" && type !== "radio" || element.isContentEditable;
  }
  function fireDeterminedAction(el, path2) {
    const delegateEvent = new CustomEvent("hotkey-fire", { cancelable: true, detail: { path: path2 } });
    const cancelled = !el.dispatchEvent(delegateEvent);
    if (cancelled)
      return;
    if (isFormField(el)) {
      el.focus();
    } else {
      el.click();
    }
  }
  function expandHotkeyToEdges(hotkey2) {
    return hotkey2.split(",").map((edge) => edge.split(" "));
  }
  function hotkey(event) {
    const elideShift = event.code.startsWith("Key") && event.shiftKey && event.key.toUpperCase() === event.key;
    return `${event.ctrlKey ? "Control+" : ""}${event.altKey ? "Alt+" : ""}${event.metaKey ? "Meta+" : ""}${event.shiftKey && !elideShift ? "Shift+" : ""}${event.key}`;
  }
  var hotkeyRadixTrie = new RadixTrie();
  var elementsLeaves = /* @__PURE__ */ new WeakMap();
  var currentTriePosition = hotkeyRadixTrie;
  var resetTriePositionTimer = null;
  var path = [];
  function resetTriePosition() {
    path = [];
    resetTriePositionTimer = null;
    currentTriePosition = hotkeyRadixTrie;
  }
  function keyDownHandler(event) {
    if (event.defaultPrevented)
      return;
    if (!(event.target instanceof Node))
      return;
    if (isFormField(event.target)) {
      const target = event.target;
      if (!target.id)
        return;
      if (!target.ownerDocument.querySelector(`[data-hotkey-scope="${target.id}"]`))
        return;
    }
    if (resetTriePositionTimer != null) {
      window.clearTimeout(resetTriePositionTimer);
    }
    resetTriePositionTimer = window.setTimeout(resetTriePosition, 1500);
    const newTriePosition = currentTriePosition.get(hotkey(event));
    if (!newTriePosition) {
      resetTriePosition();
      return;
    }
    path.push(hotkey(event));
    currentTriePosition = newTriePosition;
    if (newTriePosition instanceof Leaf) {
      const target = event.target;
      let shouldFire = false;
      let elementToFire;
      const formField = isFormField(target);
      for (let i = newTriePosition.children.length - 1; i >= 0; i -= 1) {
        elementToFire = newTriePosition.children[i];
        const scope = elementToFire.getAttribute("data-hotkey-scope");
        if (!formField && !scope || formField && target.id === scope) {
          shouldFire = true;
          break;
        }
      }
      if (elementToFire && shouldFire) {
        fireDeterminedAction(elementToFire, path);
        event.preventDefault();
      }
      resetTriePosition();
    }
  }
  function install(element, hotkey2) {
    if (Object.keys(hotkeyRadixTrie.children).length === 0) {
      document.addEventListener("keydown", keyDownHandler);
    }
    const hotkeys = expandHotkeyToEdges(hotkey2 || element.getAttribute("data-hotkey") || "");
    const leaves = hotkeys.map((h) => hotkeyRadixTrie.insert(h).add(element));
    elementsLeaves.set(element, leaves);
  }
  function uninstall(element) {
    const leaves = elementsLeaves.get(element);
    if (leaves && leaves.length) {
      for (const leaf of leaves) {
        leaf && leaf.delete(element);
      }
    }
    if (Object.keys(hotkeyRadixTrie.children).length === 0) {
      document.removeEventListener("keydown", keyDownHandler);
    }
  }

  // app/javascript/controllers/hotkey_controller.js
  var hotkey_controller_default = class extends Controller {
    connect() {
      install(this.element);
    }
    disconnect() {
      uninstall(this.element);
    }
  };

  // app/javascript/controllers/inline_edit_controller.js
  var inline_edit_controller_default = class extends Controller {
    static targets = ["display", "input", "editLink", "editingLinks"];
    connect() {
      this.editing = false;
    }
    onKeyup(event) {
      if (this.editing && event.key === "Escape") {
        this.editing = false;
      } else if (this.editing && event.ctrlKey && event.key === "Enter") {
        this.speichern(event);
      }
    }
    editieren(event) {
      event.preventDefault();
      this.editing = true;
    }
    speichern(event) {
      event.preventDefault();
      $j.rails.ajax({
        url: this.data.get("speichern-url"),
        type: "POST",
        data: "inhalt=" + $j(this.inputTarget).val().trim(),
        dataType: "text",
        success: (data) => {
          $j(this.inputTarget).val(data);
          $j(this.displayTarget).html(data.replace(/\n/g, "<br>"));
          this.editing = false;
        },
        error: (data) => {
          alert(`Fehler: ${data.responseText}`);
        }
      });
    }
    abbrechen(event) {
      event.preventDefault();
      this.editing = false;
    }
    get editing() {
      return this.data.get("editing") === "true";
    }
    set editing(editing) {
      this.data.set("editing", editing);
      if (editing) {
        $j(this.displayTarget).hide();
        $j(this.editLinkTarget).hide();
        $j(this.inputTarget).show();
        $j(this.inputTarget).focus().select();
        $j(this.editingLinksTarget).show();
      } else {
        $j(this.inputTarget).hide();
        $j(this.editingLinksTarget).hide();
        $j(this.displayTarget).show();
        $j(this.editLinkTarget).show();
      }
    }
  };

  // app/javascript/controllers/interne_veranstaltung/edit_teilnehmer_controller.js
  var edit_teilnehmer_controller_default = class extends Controller {
    static targets = [
      "emailContainer",
      "betreff",
      "statusSelect",
      "zusaetzlicherTextFeld",
      "toggleButton"
    ];
    static values = {
      id: String,
      teilnehmerId: String
    };
    get teilnehmerStatus() {
      return this.statusSelectTarget.value;
    }
    connect() {
    }
    emailBereichAktualisieren(data) {
      $j(this.emailContainerTarget).html(data.inhalt);
      $j(this.betreffTarget).html(data.betreff);
    }
    statusGeaendert() {
      const requestData = {
        status_id: this.teilnehmerStatus,
        zusaetzlicher_text: this.zusaetzlicherTextFeldTarget.value,
        mit_email: this.toggleButtonTarget.value
      };
      if (this.teilnehmerStatus === "12") {
        $j.get(
          `/tu_events_verwaltung/tu_event/${this.idValue}/teilnehmer_innen/erfolgreich_teilgenommen_vorschau`,
          requestData,
          (data) => {
            this.emailBereichAktualisieren(data);
          },
          "json"
        );
      } else {
        $j.get(
          `/tu_events_verwaltung/tu_event/${this.idValue}/teilnehmer_innen/status_aenderung_vorschau`,
          requestData,
          (data) => {
            this.emailBereichAktualisieren(data);
          },
          "json"
        );
      }
    }
  };

  // app/javascript/controllers/interne_veranstaltung/formular_deaktivierer_controller.js
  var formular_deaktivierer_controller_default = class extends Controller {
    static targets = ["inputZeile", "deaktiviertCheckbox", "toggleButton", "blurBereich"];
    connect() {
      let initalStatus = this.toggleButtonTarget.value === "true";
      if (this.invertiert)
        initalStatus = !initalStatus;
      $j(document).on("tinyMCEGeladen", () => {
        this.tinymceStatusAendern(initalStatus);
      });
      this.blurBereichAndern(initalStatus);
    }
    get invertiert() {
      return this.data.get("invertiert") === "true";
    }
    tinymceStatusAendern(status) {
      if (typeof tinymce !== "undefined" && tinymce.activeEditor.getBody() !== null) {
        tinymce.activeEditor.getBody().setAttribute("contenteditable", status);
      }
    }
    blurBereichAndern(status) {
      if (!this.hasBlurBereichTarget)
        return;
      if (status) {
        $j(this.blurBereichTargets).removeClass("blurred-bereich");
      } else {
        $j(this.blurBereichTargets).addClass("blurred-bereich");
      }
      const statusVeraendertEvent = new CustomEvent("blurbereichSatusVeraendert", {
        detail: { toggleButtonStatus: status }
      });
      this.blurBereichTargets.forEach((elem) => {
        elem.dispatchEvent(statusVeraendertEvent);
      });
    }
    formStatusAendern(event) {
      const buttonStatus = this.toggleButtonTarget.value === "true", status = this.invertiert ? !buttonStatus : buttonStatus;
      if (status) {
        $j(this.inputZeileTargets).removeAttr("disabled");
        $j(this.inputZeileTargets).removeAttr("readonly");
      } else {
        $j(this.inputZeileTargets).attr("disabled", "disabled");
        $j(this.inputZeileTargets).attr("readonly", "readonly");
      }
      this.tinymceStatusAendern(status);
      this.blurBereichAndern(status);
    }
  };

  // app/javascript/controllers/interne_veranstaltung/fragebogen_controller.js
  var fragebogen_controller_default2 = class extends Controller {
    static targets = ["vorschauButton"];
    toggleButtonVeraendert(event) {
      const toggleButtonChecked = event.detail.toggleButtonStatus;
      const fragebogen = document.getElementById("fragebogen");
      const statusVeraendertEvent = new CustomEvent("fragebogenReadonlyStatusVeraendert", {
        detail: { readonly: !toggleButtonChecked }
        // Fragebogen ist nicht bearbeitbar, wenn blurred => Toggle-Button nicht checked
      });
      fragebogen.dispatchEvent(statusVeraendertEvent);
      $j(this.vorschauButtonTarget).attr("disabled", !toggleButtonChecked);
    }
  };

  // app/javascript/controllers/interne_veranstaltung/kompetenz_selector_controller.js
  var kompetenz_selector_controller_default = class extends Controller {
    static values = {
      hauptkompetenzen: Array,
      savedUnterkompetenzen: Array
    };
    static targets = [
      "unterkompetenzen",
      "hauptkompetenzen"
    ];
    connect() {
      console.log("Competency Selector connected!");
      const savedUnterkompetenzen = this.savedUnterkompetenzenValue;
      const hauptkompetenzen = this.hauptkompetenzenValue;
      this.reset();
    }
    findSavedHauptKomptenz() {
      const savedUnterkompetenzen = this.savedUnterkompetenzenValue;
      const hauptkompetenzen = this.hauptkompetenzenValue;
      if (savedUnterkompetenzen.length > 0) {
        for (let i = 0; i < hauptkompetenzen.length; i++) {
          const hauptkompetenz = hauptkompetenzen[i];
          if (hauptkompetenz.unterkompetenzen.some((uk) => uk.id == savedUnterkompetenzen[0])) {
            console.log("Selected Hauptkompetenz:", hauptkompetenz);
            return hauptkompetenz;
          }
        }
      }
      console.log("No selected Hauptkompetenz. Choose first selectable.");
      return hauptkompetenzen.find((hk) => hk.selectable);
    }
    updateUnterkompetenzen() {
      const selectedHauptkompetenzId = this.hauptkompetenzenTarget.value;
      const selectedHauptkompetenz = this.hauptkompetenzenValue.find((h) => h.id == selectedHauptkompetenzId);
      if (!selectedHauptkompetenz) return;
      this.unterkompetenzenTarget.innerHTML = "";
      selectedHauptkompetenz.unterkompetenzen.forEach((uk) => {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = "unterkompetenz_" + uk.id;
        checkbox.name = "weiterbildungskurs[unterkompetenzen][]";
        checkbox.value = uk.id;
        checkbox.disabled = !uk.selectable;
        checkbox.dataset.action = "change->interne-veranstaltung--kompetenz-selector#validateSelection";
        const label = document.createElement("label");
        label.textContent = uk.name;
        label.setAttribute("for", "unterkompetenz_" + uk.id);
        this.unterkompetenzenTarget.appendChild(checkbox);
        this.unterkompetenzenTarget.appendChild(label);
        this.unterkompetenzenTarget.appendChild(document.createElement("br"));
        if (this.checkSavedSubcompetencies && this.savedUnterkompetenzenValue.includes(uk.id.toString())) {
          checkbox.checked = true;
        }
      });
    }
    validateSelection() {
      const checkboxes = this.element.querySelectorAll('input[type="checkbox"]');
      const checkedCount = Array.from(checkboxes).filter((checkbox) => checkbox.checked).length;
      checkboxes.forEach((checkbox) => {
        if (checkedCount >= 3 && !checkbox.checked) {
          checkbox.disabled = true;
        } else {
          const selectedHauptkompetenzId = this.hauptkompetenzenTarget.value;
          const selectedHauptkompetenz = this.hauptkompetenzenValue.find((h) => h.id == selectedHauptkompetenzId);
          const unterkompetenz = selectedHauptkompetenz.unterkompetenzen.find((uk) => uk.id == parseInt(checkbox.value));
          if (unterkompetenz.selectable) {
            checkbox.disabled = false;
          }
        }
      });
    }
    reset() {
      this.hauptkompetenzenTarget.value = this.findSavedHauptKomptenz().id;
      this.checkSavedSubcompetencies = true;
      this.updateUnterkompetenzen();
      this.checkSavedSubcompetencies = false;
    }
  };

  // app/javascript/controllers/interne_veranstaltung/tabellen_namensliste_controller.js
  var tabellen_namensliste_controller_default = class extends Controller {
    static targets = ["anzeigenLink", "namensliste"];
    verstecken() {
      $j(this.anzeigenLinkTarget).show();
      $j(this.namenslisteTarget).hide(400);
    }
    anzeigen() {
      $j(this.anzeigenLinkTarget).hide();
      $j(this.namenslisteTarget).show(400);
    }
  };

  // app/javascript/controllers/job_details_controller.js
  var job_details_controller_default = class extends Controller {
    static targets = ["show", "hide", "details"];
    show() {
      $j(this.detailsTarget).show();
      $j(this.hideTarget).show();
      $j(this.showTarget).hide();
    }
    hide() {
      $j(this.detailsTarget).hide();
      $j(this.hideTarget).hide();
      $j(this.showTarget).show();
    }
  };

  // app/javascript/controllers/joblog_controller.js
  var joblog_controller_default = class extends Controller {
    connect() {
      this.logTypeFilter = this.parseLogTypeFilterFromCurrentUrl();
      this.query = this.parseQueryFromCurrentUrl();
      this.scrollToBottom();
    }
    scrollToBottom() {
      this.element.scrollTo({ top: this.element.scrollHeight });
    }
    handleStreamRender(event) {
      this.scrollIfNeeded();
      this.checkNewLogMessagesVisibility(event);
    }
    scrollIfNeeded() {
      const container = this.element;
      const threshold = 100;
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
      if (isNearBottom) {
        requestAnimationFrame(() => {
          container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
        });
      }
    }
    checkNewLogMessagesVisibility(event) {
      const newElement = event.detail.newStream.templateElement.content.querySelector("[data-log-entry]");
      if (!newElement) return;
      if (this.query == null && this.logTypeFilter == null) return;
      const logMessage = newElement.querySelector(".jobrun-message");
      const logType = newElement.dataset.logCode;
      if (!logMessage || !logType) return;
      if (this.query && !logMessage.textContent.toLowerCase().includes(this.query) || this.logTypeFilter && logType.toLowerCase() !== this.logTypeFilter) {
        newElement.style.display = "none";
      }
    }
    isBlank(value) {
      return value == null || value.toString().trim() === "";
    }
    parseLogTypeFilterFromCurrentUrl() {
      const currentUrl = new URL(window.location.href);
      const logType = currentUrl.searchParams.get("log_type");
      if (this.isBlank(logType) || logType.trim().toLowerCase() === "all") {
        return null;
      } else {
        return logType.trim().toLowerCase();
      }
    }
    parseQueryFromCurrentUrl() {
      const currentUrl = new URL(window.location.href);
      const query = currentUrl.searchParams.get("query");
      if (this.isBlank(query)) {
        return null;
      } else {
        return query.trim().toLowerCase();
      }
    }
    saveScroll(event) {
      const frame = event.target;
      if (!frame.id.startsWith("log_list_page_")) return;
      this.previousHeight = this.element.scrollHeight;
      this.previousScrollTop = this.element.scrollTop;
    }
    restoreScroll(event) {
      const frame = event.target;
      if (!frame.id.startsWith("log_list_page_")) return;
      const newHeight = this.element.scrollHeight;
      const delta = newHeight - this.previousHeight;
      this.element.scrollTop = this.previousScrollTop + delta;
    }
  };

  // app/javascript/controllers/legacy_mobile_switch_controller.js
  var legacy_mobile_switch_controller_default = class extends Controller {
    static targets = ["header", "body"];
    toggle() {
      if (this.isHidden(this.bodyTarget)) {
        this.headerTarget.classList.add("active");
        this.bodyTarget.style.display = "block";
      } else {
        this.bodyTarget.removeAttribute("style");
        this.headerTarget.classList.remove("active");
      }
    }
    // same as jQuery's .is(":hidden")
    isHidden(element) {
      return element.getClientRects().length === 0;
    }
  };

  // app/javascript/controllers/loading_controller.js
  var loading_controller_default = class extends Controller {
    static targets = ["indicator"];
    connect() {
      this.element.addEventListener("turbo:submit-start", this.showLoading.bind(this));
      this.element.addEventListener("turbo:submit-end", this.hideLoading.bind(this));
    }
    showLoading() {
      if (this.hasIndicatorTarget) {
        this.indicatorTarget.classList.remove("hidden");
      }
    }
    hideLoading() {
      if (this.hasIndicatorTarget) {
        this.indicatorTarget.classList.add("hidden");
      }
    }
  };

  // app/javascript/controllers/locale_controller.js
  var locale_controller_default = class extends Controller {
    switch(event) {
      const url = new URL(window.location.href);
      url.searchParams.set("locale", event.target.value);
      window.location.assign(url);
    }
  };

  // app/javascript/controllers/menuepunkt_controller.js
  var menuepunkt_controller_default = class extends Controller {
    /**
     * Add open and collapse buttons to a single menüpunkt and saves the states to local storage
     */
    static targets = ["showButton", "hideButton", "childMenuepunkte"];
    static values = {
      id: String
    };
    connect() {
      if (this.isOpen) this._showChildren();
    }
    showChildren() {
      this.isOpen = true;
      this._showChildren();
    }
    hideChildren() {
      this.isOpen = false;
      this.showButtonTarget.classList.remove("hidden");
      this.hideButtonTarget.classList.add("hidden");
      this.childMenuepunkteTarget.classList.add("hidden");
    }
    _showChildren() {
      this.showButtonTarget.classList.add("hidden");
      this.hideButtonTarget.classList.remove("hidden");
      this.childMenuepunkteTarget.classList.remove("hidden");
    }
    /**
     * The opened details are stored in local storage -> if the user leaves and visits the page again
     * then the same details should be opened.
     * Opens all the detail elements that are stored in the local storage
     */
    get statesObject() {
      const key = "menuepunkt-states";
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, "{}");
        return {};
      }
      return JSON.parse(localStorage.getItem(key));
    }
    set statesObject(value) {
      localStorage.setItem("menuepunkt-states", JSON.stringify(value));
    }
    get isOpen() {
      const state = this.statesObject[this.idValue];
      if (state === void 0) {
        return false;
      }
      return state;
    }
    /**
     * If a detail element is closed and opened, then it's state (true == opened, false == closed) is will be stored
     */
    set isOpen(value) {
      const states = this.statesObject;
      states[this.idValue] = value;
      this.statesObject = states;
    }
  };

  // app/javascript/controllers/menuesystem_controller.js
  var menuesystem_controller_default = class extends Controller {
    /**
     * Handles manipulating the positions of Menupunkte inside the Menusystem.
     * A menüpunkt can be:
     * - inserted between two menüpunkte.
     * - append as a child of a desired parent menüpunkt.
     *
     * The user can grab a menüpunkt, and drop is somewhere else in the tree.
     * After a menüpunkt is repositioned, a request is sent to the server, to update the database with the new
     * positions.
     */
    static targets = ["container"];
    connect() {
      this.csrfToken = document.querySelector('meta[name="csrf-token"]').content;
    }
    collapseAll() {
      const key = "menuepunkt-states", states = JSON.parse(localStorage.getItem(key));
      localStorage.removeItem(key);
      Object.entries(states).forEach(([id, open]) => {
        if (!open) return;
        const element = document.getElementById(`menuepunkt-${id}`);
        if (element === null) return;
        const hideButton = element.querySelector(".hide-button");
        hideButton.click();
      });
    }
    /**
     * Code needed for the whole thing to work
     * @param {Event} e
     */
    dragoverHandler(e) {
      e.dataTransfer.dropEffect = "move";
      e.stopPropagation();
      e.preventDefault();
    }
    /**
     *  To prevent other elements (like a random selected text) to be dropped
     * @param {Event} e
     */
    isMenuepunktDragged(e) {
      return e.dataTransfer.types.includes("menuepunkt-id");
    }
    /**
     * When the user starts dragging the element. Hides all the handles and shows the drop target icons.
     * Hides the dragged menuepunkt's element's drop target icon, to prevent this menupunkt from becoming it's own parent.
     * @param {Event} e
     */
    startDragging(e) {
      const id = e.currentTarget.dataset.menuepunktId, menuepunktElement = document.getElementById(`menuepunkt-${id}`), hideButton = menuepunktElement.querySelector(".hide-button"), targetIcon = menuepunktElement.querySelector("img.drop-target-icon"), treeNode = menuepunktElement.querySelector(".tree-node");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", id);
      e.dataTransfer.setData("menuepunkt-id", id);
      e.dataTransfer.setDragImage(treeNode, 60, 20);
      setTimeout(() => {
        treeNode.classList.add("dragging");
        hideButton.click();
        this.containerTarget.classList.add("dragging");
        targetIcon.style.visibility = "hidden";
      });
    }
    /**
     * Handles when the user drops the menupunkt on a anther menüpunkt. The menüpunkt will be inserted as
     * the last child Menüpunkt
     * @param {Event} e
     */
    appendAsChild(e) {
      if (this.isDraggedToItself(e) || !this.isMenuepunktDragged(e)) return;
      const id = e.dataTransfer.getData("menuepunkt-id"), parentId = e.currentTarget.dataset.menuepunktId, menuepunktElement = document.getElementById(`menuepunkt-${id}`);
      menuepunktElement.classList.remove("selected");
      this.sendAppendRequest(id, parentId).then((response) => {
        if (!response.success) {
          this.reportError(response);
          return;
        }
        const parentContainer = document.getElementById(`menuepunkt-${response["parent-id"]}`), menuepunktElement2 = document.getElementById(`menuepunkt-${response["id"]}`), showButton = parentContainer.querySelector(".show-button"), childrenContainer = parentContainer.querySelector(".child-menuepunkt-list");
        parentContainer.classList.remove("selected");
        childrenContainer.appendChild(menuepunktElement2);
        showButton.click();
        this.playSuccessAnimation(menuepunktElement2);
      });
    }
    /**
     * Adds a red border to the Menuepunkt element, that dragged Menuepunkt would be the
     * child of.
     * @param {Event} e
     */
    appendDragenter(e) {
      if (this.isDraggedToItself(e) || !this.isMenuepunktDragged(e)) return;
      this.getContainer(e).classList.add("selected");
    }
    /**
     * Removes the red border from the Menuepunkt element, when the dragged Menuepunkt leaves
     * the container.
     * @param {Event} e
     */
    appendDragleave(e) {
      if (this.isDraggedToItself(e) || !this.isMenuepunktDragged(e)) return;
      this.getContainer(e).classList.remove("selected");
    }
    /**
     * Shows a red box and an arrow icon between two Menuepunkt elements, when the user drags the Menuepunk over gap between
     * them.
     * @param {Event} e
     */
    insertDragenter(e) {
      if (!this.isMenuepunktDragged(e)) return;
      const element = this.getContainer(e), previewElement = element.querySelector(".insert-drop-target");
      previewElement.classList.add("selected");
    }
    /**
     * Hides the red box and the icon between two Menuepunkte, if the user drags the Menüpunkt outside of the
     * gap
     * @param {Event} e
     */
    insertDragleave(e) {
      if (!this.isMenuepunktDragged(e)) return;
      const element = this.getContainer(e), previewElement = element.querySelector(".insert-drop-target");
      previewElement.classList.remove("selected");
    }
    /**
     * Handles when the user drops the menuepunkt between two menupunkte.
     * @param {Event} e
     */
    insertAsSibling(e) {
      if (!this.isMenuepunktDragged(e)) return;
      const id = e.dataTransfer.getData("menuepunkt-id"), targetId = e.currentTarget.dataset.menuepunktId;
      e.currentTarget.classList.remove("selected");
      this.sendInsertRequest(id, targetId).then((response) => {
        if (!response.success) {
          this.reportError(response);
          return;
        }
        const element = document.getElementById(`menuepunkt-${response.id}`), siblingElement = document.getElementById(`menuepunkt-${response["sibling-id"]}`);
        element.classList.remove("selected");
        siblingElement.before(element);
        this.playSuccessAnimation(element);
      });
    }
    async sendAppendRequest(menuepunktId, parentId) {
      this.containerTarget.classList.add("loading");
      const response = await put(`/admin/menuesystem/${menuepunktId}/append_as_child`, {
        body: { "parent-id": parentId },
        responseKind: "json"
      });
      if (!response.ok) {
        window.alert("An error occurred, Menu was not moved (see console for details)");
        console.error("response", response);
        this.containerTarget.classList.remove("loading");
        throw new Error(`Request failed with status ${response.statusCode}`);
      }
      const body = await response.response.json();
      this.containerTarget.classList.remove("loading");
      return body;
    }
    async sendInsertRequest(menuepunktId, targetId) {
      this.containerTarget.classList.add("loading");
      const response = await put(`/admin/menuesystem/${menuepunktId}/insert_as_sibling`, {
        body: { "target-id": targetId },
        responseKind: "json"
      });
      if (!response.ok) {
        this.containerTarget.classList.remove("loading");
        window.alert("An error occurred, Menu was not moved (see console for details)");
        console.error("response", response);
        throw new Error(`Request failed with status ${response.statusCode}`);
      }
      const body = await response.response.json();
      this.containerTarget.classList.remove("loading");
      return body;
    }
    /**
     * Adds a green blinking animation for the main container
     */
    playSuccessAnimation(menuepunktElement) {
      const treeNode = menuepunktElement.querySelector(".tree-node");
      void treeNode.offsetWidth;
      treeNode.classList.add("move-success");
    }
    successAnimationFinished(e) {
      e.currentTarget.classList.remove("move-success");
    }
    isDraggedToItself(e) {
      const draggedId = e.currentTarget.dataset.menuepunktId, targetId = e.dataTransfer.getData("menuepunkt-id");
      return targetId == draggedId;
    }
    /**
     * Handler for 'dragend'. Show all the drag handle icons after the user dropped the menüpunkt.
     */
    showHandles(e) {
      const element = this.getContainer(e), treeItem = element.querySelector(".tree-node");
      treeItem.classList.remove("dragging");
      this.containerTarget.classList.remove("dragging");
    }
    getContainer(e) {
      const id = e.currentTarget.dataset.menuepunktId;
      return document.getElementById(`menuepunkt-${id}`);
    }
    reportError(response) {
      window.alert("An error occurred, Menu was not moved (see console for details)");
      console.error(response.error);
      console.error("Response:", response);
    }
  };

  // app/javascript/controllers/notification_box_controller.js
  var notification_box_controller_default = class extends Controller {
    static values = { autoHide: Number };
    connect() {
      this.element.style.height = "0px";
      this.element.style.overflow = "hidden";
      requestAnimationFrame(() => {
        this.element.style.transition = "height 0.3s ease-out, opacity 0.3s ease-out";
        this.element.style.height = this.element.scrollHeight + "px";
      });
      if (this.autoHideValue) {
        setTimeout(() => this.close(), this.autoHideValue * 1e3);
      }
    }
    close() {
      this.element.style.height = "0px";
      this.element.style.opacity = "0";
      setTimeout(() => {
        this.element.remove();
      }, 300);
    }
  };

  // app/javascript/controllers/organigramm_controller.js
  var organigramm_controller_default = class extends Controller {
    connect() {
      let kollektor = JSON.parse(this.data.get("kollektor"));
      for (const [key, value] of Object.entries(kollektor)) {
        for (const [child_type, cnt] of Object.entries(value["used_child_types_cnt"])) {
          let el1 = document.getElementById(key.replace(/^Organisation::/, "").split(/(?=[A-Z])/).join("_").toLowerCase());
          let el2 = document.getElementById(child_type.replace(/^Organisation::/, "").split(/(?=[A-Z])/).join("_").toLowerCase());
          if (typeof el1 != "undefined" && el1 != null && typeof el2 != "undefined" && el2 != null) {
            new LinkerLine(
              {
                start: el1,
                end: el2,
                startPlugColor: "rgba(219, 124, 10, 0.6)",
                endPlugColor: "rgba(96, 145, 3, 0.6)",
                gradient: true,
                startSocket: "bottom",
                endSocket: "top",
                path: "magnet",
                //dash: {animation: true},
                endPlug: "disc",
                middleLabel: LinkerLine.Label("" + cnt, { on: "path", color: "#4e2085" })
                //this line breaks linkerline on firefox - https://github.com/AhmedAyachi/LinkerLine/issues/15
              }
            );
          }
        }
      }
    }
  };

  // app/javascript/controllers/person_export_controller.js
  var person_export_controller_default = class extends Controller {
    static targets = [
      "vCard3QRCode",
      "vCard4QRCode"
    ];
    showVCard3() {
      $j(this.vCard4QRCodeTarget).hide();
      $j(this.vCard3QRCodeTarget).show();
    }
    showVCard4() {
      $j(this.vCard3QRCodeTarget).hide();
      $j(this.vCard4QRCodeTarget).show();
    }
  };

  // app/javascript/controllers/personal/willkommens_e_mail_controller.js
  var willkommens_e_mail_controller_default = class extends Controller {
    static targets = ["htmlPreview", "textPreview", "codePreview", "preview", "tab", "contents", "subject", "recipients", "testEmailStatus"];
    sendTestEmail() {
      $j.ajax({
        url: "/personal/willkommens_e_mail/testemail_senden",
        data: {
          email_template: { subject: this.subject, contents: this.contents },
          recipients: this.recipients
        },
        context: this,
        method: "POST",
        success: this.updateTestEmailStatus,
        dataType: "json"
      });
    }
    updateTestEmailStatus(data) {
      this.testEmailStatusTarget.textContent = data["message"];
      if (data["success"] === true)
        this.testEmailStatusTarget.className = "test-mail-success";
      else
        this.testEmailStatusTarget.className = "test-mail-error";
    }
    get recipients() {
      return $j(this.recipientsTarget).val();
    }
    get contents() {
      return $j(this.contentsTarget).val();
    }
    get subject() {
      return $j(this.subjectTarget).val();
    }
    showHtmlPreview() {
      $j(this.previewTargets).hide();
      $j(this.htmlPreviewTarget).show();
    }
    showTextPreview() {
      $j(this.previewTargets).hide();
      $j(this.textPreviewTarget).show();
    }
    showCodePreview() {
      if (!this.hasCodePreviewTarget)
        return;
      $j(this.previewTargets).hide();
      $j(this.codePreviewTarget).show();
    }
    activateTab(event) {
      $j(this.tabTargets).removeClass("ui-tabs-selected", "ui-state-active");
      $j(event.target).parent().addClass("ui-tabs-selected", "ui-state-active");
    }
  };

  // app/javascript/controllers/polymorph/adresse_controller.js
  var adresse_controller_default = class extends Controller {
    static targets = ["plzLabel"];
    austriaSelected() {
      $j(this.plzLabelTarget).addClass("required");
    }
    foreignCountrySelected() {
      $j(this.plzLabelTarget).removeClass("required");
    }
  };

  // app/javascript/controllers/progress_controller.js
  var progress_controller_default = class extends Controller {
    static targets = ["link", "progressbar", "progress", "message", "spinner", "success", "failed", "close", "interrupt"];
    static values = {
      interrupted: Boolean,
      interruptable: Boolean,
      working: Boolean,
      jid: String,
      updateOnLoad: Boolean,
      continuousUpdate: Boolean,
      statusIgnoreOptions: Boolean,
      refreshStatus: Boolean
    };
    connect() {
      this.refreshStatusValue = this.updateOnLoadValue;
      this.intervalId = setInterval(() => {
        if (this.continuousUpdateValue && !this.hasJidValue || this.refreshStatusValue) {
          this.updateStatus();
        }
      }, 1e3);
      let customEvent = new CustomEvent("tiss-progressbar-before-start", {
        bubbles: true,
        detail: {}
      });
      this.element.parentElement.dispatchEvent(customEvent);
    }
    disconnect() {
      clearInterval(this.intervalId);
    }
    run(event) {
      event.preventDefault();
      this.interruptedValue = false;
      if (this.is_not_confirmed()) return null;
      $j.ajax({
        global: false,
        url: "/tools/progress/run",
        method: "POST",
        dataType: "json",
        data: this.getRunRequestParams()
      }).done((data) => {
        this.hideLink();
        this.showProgressBar();
        this.workingValue = true;
        if (data !== null) {
          this.jidValue = data["jid"];
        }
        this.refreshStatusValue = true;
      }).fail((xhr, status, error2) => {
        alert(error2);
      });
    }
    stop(event) {
      event.preventDefault();
      if (!this.isInterruptable()) {
        return;
      }
      $j.ajax({
        global: false,
        url: "/tools/progress/stop",
        method: "POST",
        dataType: "json",
        data: this.getUpdateRequestParams()
      }).done((data) => {
        this.interruptedValue = true;
        this.hideInterruptButton();
        if (data !== null) {
          this.jidValue = data["jid"];
          this.findAndSetMessage(data["message"]);
        }
      }).fail((xhr, status, error2) => {
        alert(error2);
      });
    }
    // Wenn confirm_message definiert ist *und* der Dialog mit "abbrechen" geschlossen wurde,
    // gilt der Klick als *nicht* bestätigt.
    is_not_confirmed() {
      let confirm_message = $j(this.element).children("a.job_link").data("rtiss-jobrun-confirm");
      return confirm_message && !confirm(confirm_message);
    }
    updateStatus() {
      this.refreshStatusValue = false;
      let statusUrl = "/tools/progress/status";
      $j.ajax({
        global: false,
        url: statusUrl,
        dataType: "json",
        data: this.getUpdateRequestParams(),
        success: (data) => {
          if (data !== null) {
            if (this.isJobInProgress(data)) {
              this.hideLink();
              this.showProgressBar();
              this.setProgress(this.getPercentFinished(data));
              this.findAndSetMessage(data["message"]);
              if (!this.hasJidValue && data["jid"]) {
                this.jidValue = data["jid"];
              }
              this.refreshStatusValue = true;
              if (this.workingValue === false) {
                this.workingValue = true;
                let customEvent = new CustomEvent("tiss-progressbar-start-working", {
                  bubbles: true,
                  detail: {}
                });
                this.element.parentElement.dispatchEvent(customEvent);
              }
            } else {
              if (this.workingValue) {
                this.finishJob(data);
              } else if (this.hasJidValue) {
                this.hideLink();
                this.showProgressBar();
                this.finishJob(data);
              }
            }
          }
        }
      });
    }
    finishJob(data) {
      this.workingValue = false;
      this.interruptedValue = false;
      this.setProgress(100);
      this.findAndSetMessage(data["message"]);
      $j(this.spinnerTarget).hide();
      let customEvent = new CustomEvent("tiss-progressbar-after-completion-or-fail", {
        bubbles: true,
        detail: {}
      });
      this.element.parentElement.dispatchEvent(customEvent);
      let waitTime = 2e3;
      if (this.isJobFailed(data)) {
        $j(this.failedTarget).show();
        $j(this.progressTarget).hide();
        $j(this.closeTarget).show();
        waitTime = 5e3;
      } else {
        $j(this.successTarget).show();
      }
      if (this.isCallbackDefined()) {
        $j(this.progressbarTarget).hide("fade", waitTime, () => {
          this.showLink();
          this.invokeCallback(data);
        });
      } else if (this.isJobCompleted(data)) {
        $j(this.progressbarTarget).hide("fade", waitTime, () => {
          this.showLink();
        });
      }
    }
    getRunRequestParams() {
      let params = {};
      params["job"] = $j(this.element).data("job");
      this.addJobOptionsToParams(params);
      return params;
    }
    getUpdateRequestParams() {
      let params = {};
      params["job"] = $j(this.element).data("job");
      if (this.hasJidValue) {
        params["jid"] = this.jidValue;
      }
      params["ignoreOptions"] = this.statusIgnoreOptionsValue;
      this.addJobOptionsToParams(params);
      return params;
    }
    addJobOptionsToParams(params) {
      const jobOptions = this.getJobOptions();
      for (let key in jobOptions) {
        params[key] = jobOptions[key];
      }
    }
    getJobOptions() {
      let attributes = this.element.attributes;
      let jobOptions = {};
      for (let i = 0; i < attributes.length; i++) {
        let attributeName = attributes[i].name;
        if (attributeName.startsWith("data-job-param")) {
          let attributeValue = attributes[i].value;
          jobOptions[attributeName.replace("data-", "")] = attributeValue;
        }
      }
      return jobOptions;
    }
    close() {
      $j(this.progressbarTarget).hide("fade", 1e3, () => this.showLink());
    }
    isJobInProgress(data) {
      return data["status"] === "working" || data["status"] === "queued" || data["status"] === "retrying";
    }
    isJobFailed(data) {
      return data["status"] === "failed";
    }
    isJobCompleted(data) {
      return data["status"] === "completed" || data["status"] === "complete";
    }
    getPercentFinished(data) {
      if (typeof data["pct_complete"] !== "undefined") {
        return data["pct_complete"];
      } else if (typeof data["num"] !== "undefined" && typeof data["total"] !== "undefined") {
        return Math.round(data["num"] / data["total"] * 100);
      } else {
        return 0;
      }
    }
    hideLink() {
      if (this.hasLinkTarget) {
        $j(this.linkTarget).hide();
      }
    }
    showLink() {
      if (this.hasLinkTarget) {
        $j(this.linkTarget).show();
      }
    }
    linkText() {
      if (this.hasLinkTarget) {
        return $j(this.linkTarget).text();
      } else {
        return "";
      }
    }
    showProgressBar() {
      $j(this.progressbarTarget).css("display", "flex");
      if (!this.isInterruptable()) {
        this.hideInterruptButton();
      }
    }
    isInterruptable() {
      return this.interruptableValue && !this.interruptedValue;
    }
    hideInterruptButton() {
      if (this.hasInterruptTarget) {
        $j(this.interruptTarget).hide();
      }
    }
    findAndSetMessage(message) {
      if (this.interruptedValue) {
        this.setMessage("Abbruchbefehl an Job gesendet");
      } else if (typeof message === "string") {
        this.setMessage(message);
      } else {
        this.setMessage(this.linkText());
      }
    }
    setProgress(percent) {
      $j(this.progressTarget).attr("value", percent);
    }
    setMessage(message) {
      $j(this.messageTarget).text(message);
    }
    isCallbackDefined() {
      return typeof $j(this.element).data("job-completed-callback") !== "undefined";
    }
    invokeCallback(data = {}) {
      let action = $j(this.element).data("job-completed-callback");
      if (action === "reload") {
        window.location.reload();
      } else {
        let render_data = $j(this.element).data("job-return-status-via");
        if (render_data === "get") {
          let params = {};
          if (data["jid"])
            params["uuid"] = data["jid"];
          else if (data["uuid"])
            params["uuid"] = data["uuid"];
          if (data["message"]) {
            if (data["message"].length > 120)
              params["message"] = data["message"].substring(0, 115) + " ...";
            else
              params["message"] = data["message"];
          }
          if (data["status"])
            params["status"] = data["status"];
          if (data["update_time"])
            params["time"] = data["update_time"];
          if (Object.keys(params).length > 0) {
            let url_params = [];
            for (let k in params)
              url_params.push(k + "=" + encodeURIComponent(params[k]));
            action += (action.indexOf("?") > -1 ? "&" : "?") + url_params.join("&");
          }
          $j.get(action);
        } else if (render_data === "post") {
          $j.post(action, data);
        } else {
          $j.get(action);
        }
      }
    }
  };

  // app/javascript/controllers/schnittstelle_controller.js
  var schnittstelle_controller_default = class extends Controller {
    toggle(ev) {
      console.log("toggle called");
      ev.preventDefault();
      let target_selector = this.data.get("element-selector");
      let img = this.element.querySelector("img[data-rtiss-open-eye]");
      console.log(img);
      let elem = document.querySelector(target_selector);
      if (elem)
        if (elem.style.display == "none") {
          elem.style.display = "table-row";
          img.src = img.getAttribute("data-rtiss-closed-eye");
          img.alt = "Verstecken";
          img.title = "Verstecken";
        } else {
          elem.style.display = "none";
          img.src = img.getAttribute("data-rtiss-open-eye");
          img.alt = "Zeigen";
          img.title = "Zeigen";
        }
    }
  };

  // app/javascript/controllers/service_center_person_link_controller.js
  var service_center_person_link_controller_default = class extends Controller {
    openPerson(event) {
      $j("#person_anzeige").hide("fade", 100, () => {
        $j("#warte_auf_ajax_suchergebnis > h2").text(event.detail.displayName);
        $j("#warte_auf_ajax_suchergebnis").show("fade", 200);
        window.location = `/service_center/person?person_id=${event.detail.id}&suche=${event.detail.query}`;
      });
    }
  };

  // app/javascript/controllers/sidebar_menu_controller.js
  var SCROLL_KEY = "sidebar-menu-scroll";
  var sidebar_menu_controller_default = class extends Controller {
    static values = { activeId: String };
    connect() {
      this.markActive();
      requestAnimationFrame(() => {
        const saved = this.restoreScroll();
        if (saved?.activeId !== this.activeIdValue) this.scrollActiveIntoView();
      });
    }
    // connected to turbo:before-render@document and pagehide@window
    persistScroll() {
      try {
        sessionStorage.setItem(
          SCROLL_KEY,
          JSON.stringify({ top: this.element.scrollTop, activeId: this.activeIdValue })
        );
      } catch {
      }
    }
    restoreScroll() {
      let saved = null;
      try {
        saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY));
      } catch {
      }
      if (saved && Number.isFinite(saved.top)) this.element.scrollTop = saved.top;
      return saved;
    }
    update() {
      this.markActive();
      this.scrollActiveIntoView();
    }
    scrollActiveIntoView() {
      const item = this.activeMenuItem;
      if (!item) return;
      const row = item.querySelector(":scope > a, :scope > button") ?? item;
      const container = this.element;
      const rowRect = row.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const isVisible = rowRect.top >= containerRect.top && rowRect.bottom <= containerRect.bottom;
      if (isVisible) return;
      const offset = 16;
      container.scrollTop += rowRect.top - containerRect.top - offset;
    }
    markActive() {
      this.element.querySelectorAll(".tl-menu__item--active").forEach(
        (el) => el.classList.remove("tl-menu__item--active")
      );
      this.activeMenuItem = null;
      if (!this.activeIdValue) return;
      this.activeMenuItem = this.element.querySelector(`#menu-item-${this.activeIdValue}`);
      if (!this.activeMenuItem) return;
      this.activeMenuItem.classList.add("tl-menu__item--active");
      this.expandAncestors();
    }
    expandAncestors() {
      let list = this.activeMenuItem.closest(".tl-menu__list");
      while (list && this.element.contains(list)) {
        if (list.id) {
          this.element.querySelector(`[aria-controls="${list.id}"]`)?.setAttribute("aria-expanded", "true");
        }
        list = list.parentElement.closest(".tl-menu__list");
      }
    }
  };

  // app/javascript/controllers/stab_termin_controller.js
  var stab_termin_controller_default = class extends Controller {
    connect() {
      this.initChannel();
    }
    initChannel() {
      cable_default({ channel: "StabTerminChannel" }, {
        connected() {
        },
        received(data) {
          $j("#actual").html(data.message);
        },
        disconnected() {
        }
      });
    }
  };

  // app/javascript/controllers/studium/erstaufnahme_controller.js
  var erstaufnahme_controller_default = class extends Controller {
    static targets = ["notizen", "adresseToggle", "zustelladresse"];
    connect() {
      this.toggleAdresse();
    }
    toggleNotizen(event) {
      const checked = event.target.checked;
      if (checked) {
        this.notizenTarget.style.display = "block";
      } else {
        this.notizenTarget.style.display = "none";
      }
    }
    toggleAdresse() {
      const checked = this.adresseToggleTarget.checked;
      if (checked) {
        this.zustelladresseTarget.style.display = "none";
      } else {
        this.zustelladresseTarget.style.display = "block";
      }
    }
  };

  // app/javascript/controllers/studium/studentenerstanmeldung_controller.js
  var studentenerstanmeldung_controller_default = class extends Controller {
    static targets = ["zustelladresseContainer", "zustelladresseCheckbox"];
    toggleZustelladresse() {
      if (this.zustelladresseStatus) {
        this.zustelladresseContainerTarget.style.display = "none";
      } else {
        this.zustelladresseContainerTarget.style.display = "";
      }
    }
    get zustelladresseStatus() {
      return this.zustelladresseCheckboxTarget.value === "true";
    }
  };

  // app/javascript/controllers/studium/studierendenstammdaten_form_controller.js
  var studierendenstammdaten_form_controller_default = class extends Controller {
    static values = {
      id: String
    };
    connect() {
    }
    static targets = [
      "matrikelnummerInput",
      "maturaDatumSelect",
      "maturaDatumLabel",
      "alsZustellAdrSetzenHiddenInput",
      "zustellAdresseFieldset",
      "schulformSelect",
      "notizenContainer"
    ];
    schulformChanged() {
      const i = this.schulformSelectTarget.selectedIndex, selected = this.schulformSelectTarget.options[i], type = selected.dataset.type;
      switch (type) {
        case "inlaendisch":
        case "auslaendisch":
          this.maturaDatumLabelTarget.classList.add("required");
          break;
        case "keine":
          this.maturaDatumLoeschen();
        case void 0:
          this.maturaDatumLabelTarget.classList.remove("required");
          break;
        default:
          console.error(`Unknown Schulform ${type}`);
      }
    }
    maturaDatumLoeschen() {
      $j(this.maturaDatumSelectTargets).val("");
    }
    toggelZustellAdresse(event) {
      const checked = $j(event.target).is(":checked");
      $j(this.alsZustellAdrSetzenHiddenInputTarget).val(checked);
      if (checked) $j(this.zustellAdresseFieldsetTarget).addClass("hidden-area");
      else $j(this.zustellAdresseFieldsetTarget).removeClass("hidden-area");
    }
    toggleNotizen(event) {
      const checked = $j(event.target).is(":checked");
      if (!checked) $j(this.notizenContainerTarget).addClass("hidden-area");
      else $j(this.notizenContainerTarget).removeClass("hidden-area");
    }
    newMatrikelNumber() {
      $j.ajax({
        type: "POST",
        url: `/studium/student_stammdaten/neue_matrikelnummer_vergeben/${this.idValue}`,
        dataType: "json",
        success: (data) => {
          $j(this.matrikelnummerInputTarget).val(data["matrikelnummer"]);
        }
      });
    }
  };

  // app/javascript/controllers/textfeld_copy_controller.js
  var textfeld_copy_controller_default = class extends Controller {
    static targets = ["textfeld"];
    textSpeichern() {
      const textfeldObj = $j(this.textfeldTarget);
      const disabled = textfeldObj.is(":disabled");
      if (disabled) {
        textfeldObj.prop("disabled", false);
      }
      this.textfeldTarget.select();
      this.textfeldTarget.setSelectionRange(0, 99999);
      document.execCommand("copy");
      if (disabled) {
        textfeldObj.prop("disabled", true);
      }
    }
  };

  // app/javascript/controllers/tiss_jstree_controller.js
  var tiss_jstree_controller_default = class extends Controller {
    static targets = ["baum", "hiddenInputContainer", "baumSuche", "baumElement"];
    ctrPressed = false;
    get baumObjekt() {
      return this._baumObjekt;
    }
    set baumObjekt(baumObjekt) {
      this._baumObjekt = baumObjekt;
    }
    connect() {
      const baumConfig = {
        core: {
          themes: {
            name: "rtiss",
            dots: true,
            icons: false
          }
        },
        plugins: ["checkbox", "ui", "themes", "search", "changed"],
        checkbox: { three_state: false, cascade: "undetermined" }
      };
      if (this.datenQuelle === "ajax") {
        baumConfig["core"]["data"] = {
          url: this.datenUrl,
          dataType: "json"
        };
      }
      if (this.cascading === "down_ctrl") {
        baumConfig.checkbox.cascade = "undetermined";
      } else if (this.cascading == "up+down+undetermined") {
        baumConfig.checkbox.three_state = true;
      } else {
        baumConfig.checkbox.cascade = this.cascading;
      }
      $j(this.baumTarget).on("changed.jstree", (event, data) => {
        if (data.action === "deselect_node" || data.action === "select_node") {
          this.dispatchChangeEvent();
        }
        if (this.cascading === "down_ctrl") {
          if (!this.ctrPressed) return;
          if (data.action === "select_node") $j(this.baumTarget).jstree(true).check_node(data.node.children_d);
          if (data.action === "deselect_node") $j(this.baumTarget).jstree(true).uncheck_node(data.node.children_d);
        }
      }).on("ready.jstree", () => {
        if (this.disabled) {
          this.baumObjekt.close_all();
        }
      }).jstree(baumConfig).bind("loaded.jstree", (e, data) => {
        if (this.datenQuelle === "ajax") {
          this.werteLaden(e, data);
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Control") {
          this.ctrPressed = true;
        }
      });
      document.addEventListener("keyup", (e) => {
        if (e.key === "Control") {
          this.ctrPressed = false;
        }
      });
      this.baumObjekt = $j(this.baumTarget).jstree();
    }
    dispatchChangeEvent() {
      const event = new Event("change", { bubbles: true, cancelable: false });
      this.baumTarget.dispatchEvent(event);
    }
    baumStatusAendern(event) {
      const status = event.detail.status;
      this.baumObjekt.open_all();
      $j(this.baumSucheTarget).attr("disabled", status);
      $j.each($j(this.baumElementTargets), (i, element) => {
        if (status) this.baumObjekt.disable_node(element.id);
        else this.baumObjekt.enable_node(element.id);
      });
      this.baumObjekt.close_all();
      if (!status && this.data.get("erstes-element-aufklappen") === "true") {
        this.baumObjekt.open_node($j(this.baumElementTarget).attr("id"));
      }
      this.disabled = status;
    }
    suchen() {
      this.baumObjekt.search($j(this.baumSucheTarget).val());
    }
    baumAusklappen() {
      this.baumObjekt.open_all();
    }
    baumZuklappen() {
      this.baumObjekt.close_all();
    }
    werteLaden(e, data) {
      $j.get(
        this.valueUrl,
        (werte) => {
          werte.forEach((wert) => {
            $j(this.baumTarget).jstree("select_node", wert, true);
          });
        },
        "json"
      );
    }
    baumChanged() {
      console.log("hi");
    }
    // Beim Suchen wird change event gebubbled nach oben. Das ist of nicht erwünch, wenn man ein evnetlistener auf dem
    // Baum hat.
    bubblingEntfernen(event) {
      event.stopPropagation();
    }
    serialize() {
      return new Promise((resolve, reject) => {
        const selectedItems = $j(this.baumTarget).jstree().get_selected(true), hiddenInputContainer = $j(this.hiddenInputContainerTarget);
        hiddenInputContainer.empty();
        selectedItems.forEach((item) => {
          if (item.data === null || item.data.objektId === null) {
            return;
          }
          hiddenInputContainer.append(
            $j("<input>", {
              type: "hidden",
              name: this.hiddenInputName,
              value: item.data.objektId
            })
          );
        });
        resolve({ selectedItems });
      });
    }
    set hiddenInputName(name) {
      if (name === void 0 || name == null) {
        throw "Inputname f\xFCr den Baum nicht gefunden";
      }
      this.data.set("inputName", name);
    }
    get hiddenInputName() {
      return this.data.get("inputName");
    }
    get disabled() {
      return this.data.get("disabled") === "true";
    }
    set disabled(istDisabeld) {
      this.data.set("disabled", istDisabeld);
    }
    get cascading() {
      return this.data.get("cascading");
    }
    set cascading(cascadingValue) {
      this.data.set("cascading", cascadingValue);
    }
    get datenUrl() {
      return this.data.get("datenUrl");
    }
    get datenQuelle() {
      return this.data.get("datenQuelle");
    }
    get valueUrl() {
      return this.data.get("valueUrl");
    }
  };

  // app/javascript/controllers/toggle_button_controller.js
  var toggle_button_controller_default = class extends Controller {
    static targets = ["checkbox", "hiddenInput"];
    get invertiert() {
      return this.data.get("invertiert") === "true";
    }
    connect() {
      this.updateHiddenInput();
    }
    updateHiddenInput(event) {
      let status = $j(this.checkboxTarget).is(":checked");
      if (this.invertiert)
        status = !status;
      $j(this.hiddenInputTarget).val(status);
      this.hiddenInputTarget.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  // app/javascript/controllers/toggle_guckguck_class_controller.js
  var toggle_guckguck_class_controller_default = class extends Controller {
    static targets = ["versteckt", "versteckbar"];
    connect() {
      this.element.classList.add("toggle-guckguck");
      this.versteckbarTargets.forEach((el, i) => {
        el.classList.add("guckguck-sichtbar");
      });
      this.verstecktTargets.forEach((el, i) => {
        el.classList.add("guckguck-versteckt");
      });
    }
    toggle(event) {
      console.log("Stimulus toggle!", this.element);
      this.versteckbarTargets.forEach((el, i) => {
        el.classList.toggle("guckguck-nicht");
      });
      this.verstecktTargets.forEach((el, i) => {
        el.classList.toggle("guckguck-nicht");
      });
    }
  };

  // app/javascript/controllers/turbo_language_switching_controller.js
  var turbo_language_switching_controller_default = class extends Controller {
    connect() {
      console.log("Connecting turbo_language_switching controller.");
      this.updateLink();
      this.observeTurbo();
    }
    updateLink() {
      console.log("TurboFrame rerender detected - updating language switching url..");
      const targetLocale = I18n.locale === "de" ? "en" : "de";
      const link = document.querySelector("span#toolNavFormLang > a");
      if (!link) {
        console.error("turbo_language_switching: Couldn't find the language switching link.");
        return;
      }
      const url = new URL(window.location.href);
      const params = new URLSearchParams(url.search);
      params.set("locale", targetLocale);
      url.search = params.toString();
      console.log("turbo_language_switching: Updating language switching URL to: ", url.toString());
      link.href = url.toString();
    }
    observeTurbo() {
      document.addEventListener("turbo:render", () => this.updateLink());
    }
  };

  // app/javascript/controllers/turbo_missing_frame_controller.js
  var turbo_missing_frame_controller_default = class extends Controller {
    connect() {
      console.log("Connecting turbo_missing_frame controller.");
      document.addEventListener("turbo:frame-missing", this.handleFrameMissing.bind(this));
    }
    disconnect() {
      console.log("Disonnecting turbo_missing_frame controller.");
      document.removeEventListener("turbo:frame-missing", this.handleFrameMissing);
    }
    handleFrameMissing(event) {
      event.preventDefault();
      if (event.detail.response.redirected) {
        event.detail.visit(event.detail.response);
      } else {
        let errorHtml = '<div class="staticErrorMessage" style="margin-top: 2em;">';
        errorHtml += TissI18n.t("js.fehlermeldungen.unknown_error_txt");
        errorHtml += "</div>";
        event.target.innerHTML = errorHtml;
      }
    }
  };

  // app/javascript/controllers/tuwis_pers_person_link_controller.js
  var tuwis_pers_person_link_controller_default = class extends Controller {
    openPerson(event) {
      window.location = `/personal/tuwis_pers?person_id=${event.detail.id}&suche=${event.detail.query}`;
    }
  };

  // app/javascript/controllers/universitaetsreife_controller.js
  var universitaetsreife_controller_default = class extends Controller {
    static targets = [
      "inlaendischOption",
      "auslaendischOption",
      "schulformOption",
      "schulformSelect",
      "ausstellungsstaatSelect",
      "defaultSchulformOption"
    ];
    ausstellungsstaatSelected() {
      switch (this.selectedCountryType) {
        case "foreign":
          this.foreignSelected();
          break;
        case "austrian":
          this.austriaSelected();
          break;
        case "blank":
          this.blankSelected();
          break;
        default:
          console.error(`Unknown country type '${this.selectedCountryType}'`);
      }
    }
    blankSelected() {
      if (this.selectedLupSchulformTyp !== "keine") this.resetSelect();
      this.auslaendischOptionTargets.forEach(this.hideOption);
      this.inlaendischOptionTargets.forEach(this.hideOption);
    }
    austriaSelected() {
      if (this.selectedLupSchulformTyp === "auslaendisch") this.resetSelect();
      this.auslaendischOptionTargets.forEach(this.hideOption);
      this.inlaendischOptionTargets.forEach(this.showOption);
    }
    foreignSelected() {
      if (this.selectedLupSchulformTyp === "inlaendisch") this.resetSelect();
      this.inlaendischOptionTargets.forEach(this.hideOption);
      this.auslaendischOptionTargets.forEach(this.showOption);
    }
    hideOption(elem) {
      elem.style.display = "none";
    }
    showOption(elem) {
      elem.style.display = "block";
    }
    getType(selectElement) {
      const i = selectElement.selectedIndex, selected = selectElement.options[i];
      return selected.dataset.type;
    }
    get selectedLupSchulformTyp() {
      return this.getType(this.schulformSelectTarget);
    }
    get selectedCountryType() {
      return this.getType(this.ausstellungsstaatSelectTarget);
    }
    resetSelect() {
      this.defaultSchulformOptionTarget.selected = "selected";
    }
  };

  // app/javascript/controllers/uptudate_gewaehlte_person_dazufuegen_controller.js
  var uptudate_gewaehlte_person_dazufuegen_controller_default = class extends Controller {
    static targets = ["ausgewaehltePersonId", "autocompletePersonenSuchForm"];
    openPerson(event) {
      $j("#mitglied_form :input").prop("disabled", true);
      $j("#mitglied_form").fadeTo(300, 0.3);
      this.ausgewaehltePersonIdTarget.value = event.detail.id;
      this.autocompletePersonenSuchFormTarget.submit();
    }
  };

  // app/javascript/controllers/url_shortener_controller.js
  var url_shortener_controller_default = class extends Controller {
    static targets = ["urlinput", "urlTabellenBody", "fehlermeldungen", "zuletztGeneriertContainer"];
    sendeInput(event) {
      if (event.keyCode === 13) {
        this.kuerzenSubmit();
      }
    }
    kuerzenSubmit() {
      const url = this.urlinputTarget.value, fehlermeldungContainer = $j(this.fehlermeldungenTarget);
      fehlermeldungContainer.empty();
      $j.post("/tools/url_shortener/url_kuerezen", { url }, (html) => {
        $j(this.urlinputTarget).val("");
        $j(this.zuletztGeneriertContainerTarget).show();
        const neueZeile = $j(html);
        neueZeile.addClass("aktuell-url");
        $j(this.urlTabellenBodyTarget).find("tr").removeClass();
        neueZeile.hide();
        $j(this.urlTabellenBodyTarget).prepend(neueZeile);
        neueZeile.show(500);
      }, "html").fail((error2) => {
        if (error2.status === 400) {
          fehlermeldungContainer.text(error2.responseText);
        }
      });
    }
  };

  // app/javascript/controllers/url_shortener_zeile_controller.js
  var url_shortener_zeile_controller_default = class extends Controller {
    static targets = ["shortenedUrlZelle", "shortenedUrl"];
    urlZelleMarkieren() {
      this.shortenedUrlZelleTarget.classList.add("url-zelle-markiert");
    }
    urlZelleMarkierungEntfernen() {
      this.shortenedUrlZelleTarget.classList.remove("url-zelle-markiert");
    }
    urlKopieren() {
      this.shortenedUrlZelleTarget.classList.add("url-zelle-klickt");
      const url = this.shortenedUrlTarget.innerText, type = "text/plain";
      const clipboardItem = new ClipboardItem({
        [type]: url
      });
      navigator.clipboard.write([clipboardItem]).then(() => {
        setTimeout(() => {
          this.shortenedUrlZelleTarget.classList.remove("url-zelle-klickt");
        }, 200);
      });
    }
  };

  // app/javascript/controllers/index.js
  application.register("accordion", accordion_controller_default);
  application.register("aktiviere-menuepunkt", aktiviere_menuepunkt_controller_default);
  application.register("aufnahme--kontaktdaten-form", kontaktdaten_form_controller_default);
  application.register("aufnahme--portfolio", portfolio_controller_default);
  application.register("aufnahme--tucard", tucard_controller_default);
  application.register("aufnahme--urteil", urteil_controller_default);
  application.register("aufnahmeverfahren", aufnahmeverfahren_controller_default);
  application.register("aussendung--filter", filter_controller_default);
  application.register("aussendung--waehle-empfaenger", waehle_empfaenger_controller_default);
  application.register("autocomplete-component", autocomplete_component_controller_default);
  application.register("autosubmit", autosubmit_controller_default);
  application.register("benutzer-selektor--auswahl", auswahl_controller_default);
  application.register("benutzer-selektor--benutzer-selektor", benutzer_selektor_controller_default);
  application.register("benutzer-selektor--formular", formular_controller_default);
  application.register("brz-schnittstellen-config", brz_schnittstellen_config_controller_default);
  application.register("brz-schnittstellen-person-link", brz_schnittstellen_person_link_controller_default);
  application.register("dropdown", dropdown_controller_default);
  application.register("dynamische-formularelemente--datum-feld", datum_feld_controller_default);
  application.register("dynamische-formularelemente--exklusiv-oder-inputgruppe", exklusiv_oder_inputgruppe_controller_default);
  application.register("einausblenden", einausblenden_controller_default);
  application.register("einzelzeugnisse-progressbar", einzelzeugnisse_progressbar_controller_default);
  application.register("email-adresse-relation", email_adresse_relation_controller_default);
  application.register("email-settings--display-dot", display_dot_controller_default);
  application.register("email-settings--form-unsaved", form_unsaved_controller_default);
  application.register("email-settings--idp-conditional-confirm", idp_conditional_confirm_controller_default);
  application.register("email-settings--user-email-form", user_email_form_controller_default);
  application.register("embedded-page", embedded_page_controller_default);
  application.register("ernp-form", ernp_form_controller_default);
  application.register("externe-leiter", externe_leiter_controller_default);
  application.register("filter--filter", filter_controller_default2);
  application.register("filter--regel", regel_controller_default);
  application.register("fragebogen--ausfuellansicht", ausfuellansicht_controller_default);
  application.register("fragebogen--auswahl-antwortbereich", auswahl_antwortbereich_controller_default);
  application.register("fragebogen--fragebogen", fragebogen_controller_default);
  application.register("fragebogen--fragezeile", fragezeile_controller_default);
  application.register("fragebogen--radio-fragezeile", radio_fragezeile_controller_default);
  application.register("frame-scroll", frame_scroll_controller_default);
  application.register("gender-selector-component", gender_selector_component_controller_default);
  application.register("hello", hello_controller_default);
  application.register("hotkey", hotkey_controller_default);
  application.register("inline-edit", inline_edit_controller_default);
  application.register("interne-veranstaltung--edit-teilnehmer", edit_teilnehmer_controller_default);
  application.register("interne-veranstaltung--formular-deaktivierer", formular_deaktivierer_controller_default);
  application.register("interne-veranstaltung--fragebogen", fragebogen_controller_default2);
  application.register("interne-veranstaltung--kompetenz-selector", kompetenz_selector_controller_default);
  application.register("interne-veranstaltung--tabellen-namensliste", tabellen_namensliste_controller_default);
  application.register("job-details", job_details_controller_default);
  application.register("joblog", joblog_controller_default);
  application.register("legacy-mobile-switch", legacy_mobile_switch_controller_default);
  application.register("loading", loading_controller_default);
  application.register("locale", locale_controller_default);
  application.register("menuepunkt", menuepunkt_controller_default);
  application.register("menuesystem", menuesystem_controller_default);
  application.register("notification-box", notification_box_controller_default);
  application.register("organigramm", organigramm_controller_default);
  application.register("person-export", person_export_controller_default);
  application.register("personal--willkommens-e-mail", willkommens_e_mail_controller_default);
  application.register("polymorph--adresse", adresse_controller_default);
  application.register("progress", progress_controller_default);
  application.register("schnittstelle", schnittstelle_controller_default);
  application.register("service-center-person-link", service_center_person_link_controller_default);
  application.register("sidebar-menu", sidebar_menu_controller_default);
  application.register("stab-termin", stab_termin_controller_default);
  application.register("studium--erstaufnahme", erstaufnahme_controller_default);
  application.register("studium--studentenerstanmeldung", studentenerstanmeldung_controller_default);
  application.register("studium--studierendenstammdaten-form", studierendenstammdaten_form_controller_default);
  application.register("textfeld-copy", textfeld_copy_controller_default);
  application.register("tiss-jstree", tiss_jstree_controller_default);
  application.register("toggle-button", toggle_button_controller_default);
  application.register("toggle-guckguck-class", toggle_guckguck_class_controller_default);
  application.register("turbo-language-switching", turbo_language_switching_controller_default);
  application.register("turbo-missing-frame", turbo_missing_frame_controller_default);
  application.register("tuwis-pers-person-link", tuwis_pers_person_link_controller_default);
  application.register("universitaetsreife", universitaetsreife_controller_default);
  application.register("uptudate-gewaehlte-person-dazufuegen", uptudate_gewaehlte_person_dazufuegen_controller_default);
  application.register("url-shortener", url_shortener_controller_default);
  application.register("url-shortener-zeile", url_shortener_zeile_controller_default);

  // node_modules/i18n-js/dist/import/I18n.js
  var import_get = __toESM(require_get());
  var import_has = __toESM(require_has());
  var import_merge = __toESM(require_merge());

  // node_modules/i18n-js/dist/import/Locales.js
  var import_uniq = __toESM(require_uniq());
  var defaultLocaleResolver = (i18n, locale) => {
    const locales = [];
    const list = [];
    locales.push(locale);
    if (!locale) {
      locales.push(i18n.locale);
    }
    if (i18n.enableFallback) {
      locales.push(i18n.defaultLocale);
    }
    locales.filter(Boolean).map((entry) => entry.toString()).forEach(function(currentLocale) {
      if (!list.includes(currentLocale)) {
        list.push(currentLocale);
      }
      if (!i18n.enableFallback) {
        return;
      }
      const codes = currentLocale.split("-");
      if (codes.length === 3) {
        list.push(`${codes[0]}-${codes[1]}`);
      }
      list.push(codes[0]);
    });
    return (0, import_uniq.default)(list);
  };
  var Locales = class {
    constructor(i18n) {
      this.i18n = i18n;
      this.registry = {};
      this.register("default", defaultLocaleResolver);
    }
    register(locale, localeResolver) {
      if (typeof localeResolver !== "function") {
        const result = localeResolver;
        localeResolver = (() => result);
      }
      this.registry[locale] = localeResolver;
    }
    get(locale) {
      let locales = this.registry[locale] || this.registry[this.i18n.locale] || this.registry.default;
      if (typeof locales === "function") {
        locales = locales(this.i18n, locale);
      }
      if (!(locales instanceof Array)) {
        locales = [locales];
      }
      return locales;
    }
  };

  // node_modules/make-plural/plurals.mjs
  var en = (n, ord) => {
    const s = String(n).split("."), v0 = !s[1], t0 = Number(s[0]) == n, n10 = t0 && s[0].slice(-1), n100 = t0 && s[0].slice(-2);
    if (ord) return n10 == 1 && n100 != 11 ? "one" : n10 == 2 && n100 != 12 ? "two" : n10 == 3 && n100 != 13 ? "few" : "other";
    return n == 1 && v0 ? "one" : "other";
  };

  // node_modules/i18n-js/dist/import/Pluralization.js
  function useMakePlural({ pluralizer, includeZero = true, ordinal = false }) {
    return function(_i18n, count) {
      return [
        includeZero && count === 0 ? "zero" : "",
        pluralizer(count, ordinal)
      ].filter(Boolean);
    };
  }
  var defaultPluralizer = useMakePlural({
    pluralizer: en,
    includeZero: true
  });
  var Pluralization = class {
    constructor(i18n) {
      this.i18n = i18n;
      this.registry = {};
      this.register("default", defaultPluralizer);
    }
    register(locale, pluralizer) {
      this.registry[locale] = pluralizer;
    }
    get(locale) {
      return this.registry[locale] || this.registry[this.i18n.locale] || this.registry["default"];
    }
  };

  // node_modules/i18n-js/dist/import/helpers/camelCaseKeys.js
  var import_camelCase = __toESM(require_camelCase());
  function camelCaseKeys(target) {
    if (!target) {
      return {};
    }
    return Object.keys(target).reduce((buffer, key) => {
      buffer[(0, import_camelCase.default)(key)] = target[key];
      return buffer;
    }, {});
  }

  // node_modules/i18n-js/dist/import/helpers/isSet.js
  function isSet(value) {
    return value !== void 0 && value !== null;
  }

  // node_modules/i18n-js/dist/import/helpers/createTranslationOptions.js
  function createTranslationOptions(i18n, scope, options) {
    let translationOptions = [{ scope }];
    if (isSet(options.defaults)) {
      translationOptions = translationOptions.concat(options.defaults);
    }
    if (isSet(options.defaultValue)) {
      const message = typeof options.defaultValue === "function" ? options.defaultValue(i18n, scope, options) : options.defaultValue;
      translationOptions.push({ message });
      delete options.defaultValue;
    }
    return translationOptions;
  }

  // node_modules/bignumber.js/dist/bignumber.mjs
  var BigNumber = clone();
  var isNumeric = /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  var mathceil = Math.ceil;
  var mathfloor = Math.floor;
  var bignumberError = "[BigNumber Error] ";
  var BASE = 1e14;
  var LOG_BASE = 14;
  var MAX_SAFE_INTEGER = 9007199254740991;
  var POWS_TEN = [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, 1e13];
  var SQRT_BASE = 1e7;
  var MAX = 1e9;
  function clone(configObject) {
    var div, convertBase, basePrefix = /^(-?)0([xbo])(?=[^.])/i, isInfinityOrNaN = /^-?(Infinity|NaN)$/, whitespaceOrPlus = /^\s*\+(?!-)|^\s+|\s+$/g, P = BigNumber2.prototype = { constructor: BigNumber2, toString: null, valueOf: null }, ONE = new BigNumber2(1), DECIMAL_PLACES = 20, ROUNDING_MODE = 4, TO_EXP_NEG = -7, TO_EXP_POS = 21, MIN_EXP = -1e7, MAX_EXP = 1e7, CRYPTO = false, STRICT = true, MODULO_MODE = 1, POW_PRECISION = 0, FORMAT = {
      prefix: "",
      negativeSign: "-",
      positiveSign: "",
      groupSeparator: ",",
      groupSize: 3,
      secondaryGroupSize: 0,
      decimalSeparator: ".",
      fractionGroupSeparator: "",
      fractionGroupSize: 0,
      suffix: ""
    }, ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
    function BigNumber2(v, b) {
      var e, i, str, t, x = this;
      if (!(x instanceof BigNumber2)) return new BigNumber2(v, b);
      t = typeof v;
      if (b == null) {
        if (isBigNumber(v)) {
          x.s = v.s;
          if (!v.c || v.e > MAX_EXP) {
            x.c = x.e = null;
          } else if (v.e < MIN_EXP) {
            x.c = [x.e = 0];
          } else {
            x.e = v.e;
            x.c = v.c.slice();
          }
          return;
        }
        if (t == "number") {
          if (v * 0 != 0) {
            x.s = isNaN(v) ? null : v < 0 ? -1 : 1;
            x.c = x.e = null;
            return;
          }
          x.s = 1 / v < 0 ? (v = -v, -1) : 1;
          if (v === ~~v) {
            for (e = 0, i = v; i >= 10; i /= 10, e++) ;
            if (e > MAX_EXP) {
              x.c = x.e = null;
            } else {
              x.e = e;
              x.c = [v];
            }
            return;
          }
          return parseValidString(x, String(v));
        }
        if (t == "bigint") {
          x.s = v < 0 ? (v = -v, -1) : 1;
          return parseValidString(x, String(v));
        }
        if (t == "string") {
          str = v;
        } else {
          if (STRICT) {
            throw Error(bignumberError + "BigNumber, string, number, or BigInt expected: " + v);
          }
          str = String(v);
        }
        if (isNumeric.test(str)) {
          x.s = str.charCodeAt(0) == 45 ? (str = str.slice(1), -1) : 1;
          return parseValidString(x, str);
        }
        str = str.replace(whitespaceOrPlus, "");
        if (isInfinityOrNaN.test(str)) {
          x.s = isNaN(str) ? null : str < 0 ? -1 : 1;
          x.c = x.e = null;
          return;
        }
        str = str.replace(basePrefix, function(m, p1, p2) {
          b = (p2 = p2.toLowerCase()) == "x" ? 16 : p2 == "b" ? 2 : 8;
          return p1;
        });
        if (b) {
          return parseBaseString(x, str, b, v);
        }
        str = str.replace(/(\d)_(?=\d)/g, "$1");
        if (isNumeric.test(str)) {
          x.s = str.charCodeAt(0) == 45 ? (str = str.slice(1), -1) : 1;
          return parseValidString(x, str);
        }
        if (STRICT) {
          throw Error(bignumberError + "Not a number: " + v);
        }
        x.s = x.c = x.e = null;
      } else {
        if (t != "string") {
          if (STRICT) {
            throw Error(bignumberError + "String expected: " + v);
          }
          v = String(v);
        }
        intCheck(b, 2, ALPHABET.length, "Base");
        parseBaseString(x, v.replace(whitespaceOrPlus, ""), b, v);
      }
    }
    BigNumber2.clone = clone;
    BigNumber2.ROUND_UP = 0;
    BigNumber2.ROUND_DOWN = 1;
    BigNumber2.ROUND_CEIL = 2;
    BigNumber2.ROUND_FLOOR = 3;
    BigNumber2.ROUND_HALF_UP = 4;
    BigNumber2.ROUND_HALF_DOWN = 5;
    BigNumber2.ROUND_HALF_EVEN = 6;
    BigNumber2.ROUND_HALF_CEIL = 7;
    BigNumber2.ROUND_HALF_FLOOR = 8;
    BigNumber2.EUCLID = 9;
    BigNumber2.config = BigNumber2.set = function(obj) {
      var p, v;
      if (obj != null) {
        if (typeof obj == "object") {
          if (obj.hasOwnProperty(p = "DECIMAL_PLACES")) {
            DECIMAL_PLACES = intCheck(obj[p], 0, MAX, p);
          }
          if (obj.hasOwnProperty(p = "ROUNDING_MODE")) {
            ROUNDING_MODE = intCheck(obj[p], 0, 8, p);
          }
          if (obj.hasOwnProperty(p = "EXPONENTIAL_AT")) {
            v = obj[p];
            if (isArray(v)) {
              intCheck(v[0], -MAX, 0, p);
              intCheck(v[1], 0, MAX, p);
              TO_EXP_NEG = v[0];
              TO_EXP_POS = v[1];
            } else {
              TO_EXP_NEG = -(TO_EXP_POS = intCheck(v, -MAX, MAX, p) < 0 ? -v : v);
            }
          }
          if (obj.hasOwnProperty(p = "RANGE")) {
            v = obj[p];
            if (v) {
              if (isArray(v)) {
                intCheck(v[0], -MAX, -1, p);
                intCheck(v[1], 1, MAX, p);
                MIN_EXP = v[0];
                MAX_EXP = v[1];
              } else {
                MIN_EXP = -(MAX_EXP = intCheck(v, -MAX, MAX, p) < 0 ? -v : v);
              }
            } else {
              throw Error(bignumberError + p + " cannot be zero: " + v);
            }
          }
          if (obj.hasOwnProperty(p = "CRYPTO")) {
            v = obj[p];
            if (v === !!v) {
              if (v) {
                if (typeof crypto != "undefined" && crypto && (crypto.getRandomValues || crypto.randomBytes)) {
                  CRYPTO = v;
                } else {
                  CRYPTO = !v;
                  throw Error(bignumberError + "crypto unavailable");
                }
              } else {
                CRYPTO = v;
              }
            } else {
              throw Error(bignumberError + p + " not true or false: " + v);
            }
          }
          if (obj.hasOwnProperty(p = "STRICT")) {
            v = obj[p];
            if (v === !!v) {
              STRICT = v;
            } else {
              throw Error(bignumberError + p + " not true or false: " + v);
            }
          }
          if (obj.hasOwnProperty(p = "MODULO_MODE")) {
            MODULO_MODE = intCheck(obj[p], 0, 9, p);
          }
          if (obj.hasOwnProperty(p = "POW_PRECISION")) {
            POW_PRECISION = intCheck(obj[p], 0, MAX, p);
          }
          if (obj.hasOwnProperty(p = "FORMAT")) {
            v = obj[p];
            if (typeof v == "object") {
              for (p in v) {
                if (v.hasOwnProperty(p) && FORMAT.hasOwnProperty(p)) {
                  FORMAT[p] = v[p];
                }
              }
            } else {
              throw Error(bignumberError + p + " not an object: " + v);
            }
          }
          if (obj.hasOwnProperty(p = "ALPHABET")) {
            v = obj[p];
            if (typeof v == "string" && !/^.?$|[+\-.\s]|(.).*\1/.test(v)) {
              ALPHABET = v;
            } else {
              throw Error(bignumberError + p + " invalid: " + v);
            }
          }
        } else {
          throw Error(bignumberError + "Object expected: " + obj);
        }
      }
      return {
        DECIMAL_PLACES,
        ROUNDING_MODE,
        EXPONENTIAL_AT: [TO_EXP_NEG, TO_EXP_POS],
        RANGE: [MIN_EXP, MAX_EXP],
        CRYPTO,
        STRICT,
        MODULO_MODE,
        POW_PRECISION,
        FORMAT,
        ALPHABET
      };
    };
    BigNumber2.fromFormat = function(str, options) {
      if (typeof str !== "string") {
        throw Error(bignumberError + "Not a string: " + str);
      }
      if (options == null) {
        options = FORMAT;
      } else if (typeof options != "object") {
        throw Error(bignumberError + "Argument not an object: " + options);
      } else {
        options = resolveFormatOptions(options);
      }
      var i, isNeg, integerPart, fractionPart, negativeSign = options.negativeSign || "-", positiveSign = options.positiveSign || "", prefix = options.prefix || "", suffix = options.suffix || "", groupSeparator = options.groupSeparator || "", decimalSeparator = options.decimalSeparator || ".", fractionGroupSeparator = options.fractionGroupSeparator || "";
      if (prefix && str.indexOf(prefix) === 0) str = str.slice(prefix.length);
      if (suffix && str.lastIndexOf(suffix) === str.length - suffix.length) {
        str = str.slice(0, -suffix.length);
      }
      if (negativeSign && str.indexOf(negativeSign) === 0) {
        str = str.slice(negativeSign.length);
        isNeg = true;
      } else if (positiveSign && str.indexOf(positiveSign) === 0) {
        str = str.slice(positiveSign.length);
      }
      i = str.indexOf(decimalSeparator);
      if (i < 0) {
        if (groupSeparator) {
          while (str.indexOf(groupSeparator) > -1) {
            str = str.replace(groupSeparator, "");
          }
        }
      } else {
        integerPart = str.slice(0, i);
        fractionPart = str.slice(i + decimalSeparator.length);
        if (groupSeparator) {
          while (integerPart.indexOf(groupSeparator) > -1) {
            integerPart = integerPart.replace(groupSeparator, "");
          }
        }
        if (fractionGroupSeparator) {
          while (fractionPart.indexOf(fractionGroupSeparator) > -1) {
            fractionPart = fractionPart.replace(fractionGroupSeparator, "");
          }
        }
        str = integerPart + "." + fractionPart;
      }
      return new BigNumber2(isNeg ? "-" + str : str);
    };
    BigNumber2.isBigNumber = function(v) {
      if (!isBigNumber(v)) return false;
      var i, n, c = v.c, e = v.e, s = v.s;
      if (!isArray(c)) {
        return c === null && e === null && (s === null || s === 1 || s === -1);
      }
      if (s !== 1 && s !== -1 || e < -MAX || e > MAX || e !== mathfloor(e)) {
        return false;
      }
      if (c[0] === 0) {
        return e === 0 && c.length === 1;
      }
      i = (e + 1) % LOG_BASE;
      if (i < 1) i += LOG_BASE;
      if (String(c[0]).length !== i) {
        return false;
      }
      for (i = 0; i < c.length; i++) {
        n = c[i];
        if (n < 0 || n >= BASE || n !== mathfloor(n)) return false;
      }
      return n !== 0;
    };
    BigNumber2.maximum = BigNumber2.max = function() {
      return maxOrMin(arguments, -1);
    };
    BigNumber2.minimum = BigNumber2.min = function() {
      return maxOrMin(arguments, 1);
    };
    BigNumber2.random = (function() {
      var pow2_53 = 9007199254740992;
      var random53bitInt = Math.random() * pow2_53 & 2097151 ? function() {
        return mathfloor(Math.random() * pow2_53);
      } : function() {
        return (Math.random() * 1073741824 | 0) * 8388608 + (Math.random() * 8388608 | 0);
      };
      return function(dp) {
        var a, b, e, k, v, i = 0, c = [], rand = new BigNumber2(ONE);
        dp = dp == null ? DECIMAL_PLACES : intCheck(dp, 0, MAX);
        k = mathceil(dp / LOG_BASE);
        if (CRYPTO) {
          if (crypto.getRandomValues) {
            a = crypto.getRandomValues(new Uint32Array(k *= 2));
            for (; i < k; ) {
              v = a[i] * 131072 + (a[i + 1] >>> 11);
              if (v >= 9e15) {
                b = crypto.getRandomValues(new Uint32Array(2));
                a[i] = b[0];
                a[i + 1] = b[1];
              } else {
                c.push(v % 1e14);
                i += 2;
              }
            }
            i = k / 2;
          } else if (crypto.randomBytes) {
            a = crypto.randomBytes(k *= 7);
            for (; i < k; ) {
              v = (a[i] & 31) * 281474976710656 + a[i + 1] * 1099511627776 + a[i + 2] * 4294967296 + a[i + 3] * 16777216 + (a[i + 4] << 16) + (a[i + 5] << 8) + a[i + 6];
              if (v >= 9e15) {
                crypto.randomBytes(7).copy(a, i);
              } else {
                c.push(v % 1e14);
                i += 7;
              }
            }
            i = k / 7;
          } else {
            CRYPTO = false;
            throw Error(bignumberError + "crypto unavailable");
          }
        }
        if (!CRYPTO) {
          for (; i < k; ) {
            v = random53bitInt();
            if (v < 9e15) c[i++] = v % 1e14;
          }
        }
        k = c[--i];
        dp %= LOG_BASE;
        if (k && dp) {
          v = POWS_TEN[LOG_BASE - dp];
          c[i] = mathfloor(k / v) * v;
        }
        for (; c[i] === 0; c.pop(), i--) ;
        if (i < 0) {
          c = [e = 0];
        } else {
          for (e = -1; c[0] === 0; c.splice(0, 1), e -= LOG_BASE) ;
          for (i = 1, v = c[0]; v >= 10; v /= 10, i++) ;
          if (i < LOG_BASE) e -= LOG_BASE - i;
        }
        rand.e = e;
        rand.c = c;
        return rand;
      };
    })();
    BigNumber2.sum = function() {
      var i = 0, sum = new BigNumber2(0);
      for (; i < arguments.length; ) sum = sum.plus(arguments[i++]);
      return sum;
    };
    function parseValidString(x, str) {
      var e, i, len;
      if ((e = str.indexOf(".")) > -1) str = str.replace(".", "");
      if ((i = str.search(/e/i)) > 0) {
        if (e < 0) e = i;
        e += +str.slice(i + 1);
        str = str.substring(0, i);
      } else if (e < 0) {
        e = str.length;
      }
      for (i = 0; str.charCodeAt(i) === 48; i++) ;
      for (len = str.length; str.charCodeAt(--len) === 48; ) ;
      if (str = str.slice(i, ++len)) {
        len -= i;
        e = e - i - 1;
        if (e > MAX_EXP) {
          x.c = x.e = null;
        } else if (e < MIN_EXP) {
          x.c = [x.e = 0];
        } else {
          x.e = e;
          x.c = [];
          i = (e + 1) % LOG_BASE;
          if (e < 0) i += LOG_BASE;
          if (i < len) {
            if (i) x.c.push(+str.slice(0, i));
            for (len -= LOG_BASE; i < len; ) {
              x.c.push(+str.slice(i, i += LOG_BASE));
            }
            i = LOG_BASE - (str = str.slice(i)).length;
          } else {
            i -= len;
          }
          for (; i--; str += "0") ;
          x.c.push(+str);
        }
      } else {
        x.c = [x.e = 0];
      }
    }
    function parseBaseString(x, str, b, v) {
      var c, len, alphabet = ALPHABET.slice(0, b), i = 0, clean = "", hasDot = false, prevIsNumeral = false, caseChanged = false;
      x.s = str.charCodeAt(0) === 45 ? (str = str.slice(1), -1) : 1;
      for (len = str.length; i < len; i++) {
        c = str.charAt(i);
        if (alphabet.indexOf(c) >= 0) {
          clean += c;
          prevIsNumeral = true;
          continue;
        }
        if (c == "_") {
          if (prevIsNumeral && i + 1 < len) {
            prevIsNumeral = false;
            continue;
          }
        } else if (c == ".") {
          if (i == 0 || !hasDot && prevIsNumeral) {
            if (i + 1 == len) break;
            if (i == 0) clean = "0";
            clean += c;
            hasDot = true;
            prevIsNumeral = false;
            continue;
          }
        } else if (!caseChanged) {
          if (str == str.toUpperCase() && alphabet == alphabet.toLowerCase() && (str = str.toLowerCase()) || str == str.toLowerCase() && alphabet == alphabet.toUpperCase() && (str = str.toUpperCase())) {
            i = -1;
            clean = "";
            caseChanged = true;
            hasDot = prevIsNumeral = false;
            continue;
          }
        }
        if (STRICT) {
          throw Error(bignumberError + "Not a base " + b + " number: " + v);
        }
        x.s = x.c = x.e = null;
        return;
      }
      parseValidString(x, convertBase(clean, b, 10, x.s));
    }
    convertBase = /* @__PURE__ */ (function() {
      var decimal = "0123456789";
      function toBaseOut(str, baseIn, baseOut, alphabet) {
        var j2, arr = [0], arrL, i = 0, len = str.length;
        for (; i < len; ) {
          for (arrL = arr.length; arrL--; arr[arrL] *= baseIn) ;
          arr[0] += alphabet.indexOf(str.charAt(i++));
          for (j2 = 0; j2 < arr.length; j2++) {
            if (arr[j2] > baseOut - 1) {
              if (arr[j2 + 1] == null) arr[j2 + 1] = 0;
              arr[j2 + 1] += arr[j2] / baseOut | 0;
              arr[j2] %= baseOut;
            }
          }
        }
        return arr.reverse();
      }
      return function(str, baseIn, baseOut, sign, callerIsToString) {
        var alphabet, d, e, k, r, x, xc, y, i = str.indexOf("."), dp = DECIMAL_PLACES, rm = ROUNDING_MODE;
        if (i >= 0) {
          k = POW_PRECISION;
          POW_PRECISION = 0;
          str = str.replace(".", "");
          y = new BigNumber2(baseIn);
          x = y.pow(str.length - i);
          POW_PRECISION = k;
          y.c = toBaseOut(
            toFixedPoint(coeffToString(x.c), x.e, "0"),
            10,
            baseOut,
            decimal
          );
          y.e = y.c.length;
        }
        xc = toBaseOut(str, baseIn, baseOut, callerIsToString ? (alphabet = ALPHABET, decimal) : (alphabet = decimal, ALPHABET));
        e = k = xc.length;
        for (; xc[--k] == 0; xc.pop()) ;
        if (!xc[0]) return alphabet.charAt(0);
        if (i < 0) {
          --e;
        } else {
          x.c = xc;
          x.e = e;
          x.s = sign;
          x = div(x, y, dp, rm, baseOut);
          xc = x.c;
          r = x.r;
          e = x.e;
        }
        d = e + dp + 1;
        i = xc[d];
        k = baseOut / 2;
        r = r || d < 0 || xc[d + 1] != null;
        r = rm < 4 ? (i != null || r) && (rm == 0 || rm == (x.s < 0 ? 3 : 2)) : i > k || i == k && (rm == 4 || r || rm == 6 && xc[d - 1] & 1 || rm == (x.s < 0 ? 8 : 7));
        if (d < 1 || !xc[0]) {
          str = r ? toFixedPoint(alphabet.charAt(1), -dp, alphabet.charAt(0)) : alphabet.charAt(0);
        } else {
          if (d < xc.length) xc.length = d;
          if (r) {
            for (--baseOut; ++xc[--d] > baseOut; ) {
              xc[d] = 0;
              if (!d) {
                ++e;
                xc = [1].concat(xc);
              }
            }
          }
          for (k = xc.length; !xc[--k]; ) ;
          for (i = 0, str = ""; i <= k; str += alphabet.charAt(xc[i++])) ;
          str = toFixedPoint(str, e, alphabet.charAt(0));
        }
        return str;
      };
    })();
    div = /* @__PURE__ */ (function() {
      function multiply(x, k, base) {
        var m, temp, xlo, xhi, carry = 0, i = x.length, klo = k % SQRT_BASE, khi = k / SQRT_BASE | 0;
        for (x = x.slice(); i--; ) {
          xlo = x[i] % SQRT_BASE;
          xhi = x[i] / SQRT_BASE | 0;
          m = khi * xlo + xhi * klo;
          temp = klo * xlo + m % SQRT_BASE * SQRT_BASE + carry;
          carry = (temp / base | 0) + (m / SQRT_BASE | 0) + khi * xhi;
          x[i] = temp % base;
        }
        if (carry) x = [carry].concat(x);
        return x;
      }
      function compare2(a, b, aL, bL) {
        var i, cmp;
        if (aL != bL) {
          cmp = aL > bL ? 1 : -1;
        } else {
          for (i = cmp = 0; i < aL; i++) {
            if (a[i] != b[i]) {
              cmp = a[i] > b[i] ? 1 : -1;
              break;
            }
          }
        }
        return cmp;
      }
      function subtract(a, b, aL, base) {
        var i = 0;
        for (; aL--; ) {
          a[aL] -= i;
          i = a[aL] < b[aL] ? 1 : 0;
          a[aL] = i * base + a[aL] - b[aL];
        }
        for (; !a[0] && a.length > 1; a.splice(0, 1)) ;
      }
      return function(x, y, dp, rm, base) {
        var cmp, e, i, more, n, prod, prodL, q, qc, rem, remL, rem0, xi, xL, yc0, yL, yz, s = x.s == y.s ? 1 : -1, xc = x.c, yc = y.c;
        if (!xc || !xc[0] || !yc || !yc[0]) {
          return new BigNumber2(
            // Return NaN if either NaN, or both Infinity or 0.
            !x.s || !y.s || (xc ? yc && xc[0] == yc[0] : !yc) ? NaN : (
              // Return ±0 if x is ±0 or y is ±Infinity, or return ±Infinity as y is ±0.
              xc && xc[0] == 0 || !yc ? s * 0 : s / 0
            )
          );
        }
        q = new BigNumber2(s);
        qc = q.c = [];
        e = x.e - y.e;
        s = dp + e + 1;
        if (!base) {
          base = BASE;
          e = bitFloor(x.e / LOG_BASE) - bitFloor(y.e / LOG_BASE);
          s = s / LOG_BASE | 0;
        }
        for (i = 0; yc[i] == (xc[i] || 0); i++) ;
        if (yc[i] > (xc[i] || 0)) e--;
        if (s < 0) {
          qc.push(1);
          more = true;
        } else {
          xL = xc.length;
          yL = yc.length;
          i = 0;
          s += 2;
          n = mathfloor(base / (yc[0] + 1));
          if (n > 1) {
            yc = multiply(yc, n, base);
            xc = multiply(xc, n, base);
            yL = yc.length;
            xL = xc.length;
          }
          xi = yL;
          rem = xc.slice(0, yL);
          remL = rem.length;
          for (; remL < yL; rem[remL++] = 0) ;
          yz = yc.slice();
          yz = [0].concat(yz);
          yc0 = yc[0];
          if (yc[1] >= base / 2) yc0++;
          do {
            n = 0;
            cmp = compare2(yc, rem, yL, remL);
            if (cmp < 0) {
              rem0 = rem[0];
              if (yL != remL) rem0 = rem0 * base + (rem[1] || 0);
              n = mathfloor(rem0 / yc0);
              if (n > 1) {
                if (n >= base) n = base - 1;
                prod = multiply(yc, n, base);
                prodL = prod.length;
                remL = rem.length;
                while (compare2(prod, rem, prodL, remL) == 1) {
                  n--;
                  subtract(prod, yL < prodL ? yz : yc, prodL, base);
                  prodL = prod.length;
                  cmp = 1;
                }
              } else {
                if (n == 0) {
                  cmp = n = 1;
                }
                prod = yc.slice();
                prodL = prod.length;
              }
              if (prodL < remL) prod = [0].concat(prod);
              subtract(rem, prod, remL, base);
              remL = rem.length;
              if (cmp == -1) {
                while (compare2(yc, rem, yL, remL) < 1) {
                  n++;
                  subtract(rem, yL < remL ? yz : yc, remL, base);
                  remL = rem.length;
                }
              }
            } else if (cmp === 0) {
              n++;
              rem = [0];
            }
            qc[i++] = n;
            if (rem[0]) {
              rem[remL++] = xc[xi] || 0;
            } else {
              rem = [xc[xi]];
              remL = 1;
            }
          } while ((xi++ < xL || rem[0] != null) && s--);
          more = rem[0] != null;
          if (!qc[0]) qc.splice(0, 1);
        }
        if (base == BASE) {
          for (i = 1, s = qc[0]; s >= 10; s /= 10, i++) ;
          round(q, dp + (q.e = i + e * LOG_BASE - 1) + 1, rm, more);
        } else {
          q.e = e;
          q.r = +more;
        }
        return q;
      };
    })();
    function format(n, i, rm, id) {
      var c0, e, ne, len, str;
      rm = rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8);
      if (!n.c) return n.toString();
      c0 = n.c[0];
      ne = n.e;
      if (i == null) {
        str = coeffToString(n.c);
        str = id == 1 || id == 2 && (ne <= TO_EXP_NEG || ne >= TO_EXP_POS) ? toExponential(str, ne) : toFixedPoint(str, ne, "0");
      } else {
        n = round(new BigNumber2(n), i, rm);
        e = n.e;
        str = coeffToString(n.c);
        len = str.length;
        if (id == 1 || id == 2 && (i <= e || e <= TO_EXP_NEG)) {
          for (; len < i; str += "0", len++) ;
          str = toExponential(str, e);
        } else {
          i -= ne + (id === 2 && e > ne);
          str = toFixedPoint(str, e, "0");
          if (e + 1 > len) {
            if (--i > 0) for (str += "."; i--; str += "0") ;
          } else {
            i += e - len;
            if (i > 0) {
              if (e + 1 == len) str += ".";
              for (; i--; str += "0") ;
            }
          }
        }
      }
      return n.s < 0 && c0 ? "-" + str : str;
    }
    function isBigNumber(v) {
      return v instanceof BigNumber2 || !!v && v._isBigNumber === true;
    }
    function maxOrMin(args, n) {
      var k, y, i = 1, x = new BigNumber2(args[0]);
      for (; i < args.length; i++) {
        y = new BigNumber2(args[i]);
        if (!y.s || (k = compare(x, y)) === n || k === 0 && x.s === n) {
          x = y;
        }
      }
      return x;
    }
    function normalise(n, c, e) {
      var i = 1, j2 = c.length;
      for (; !c[--j2]; c.pop()) ;
      for (j2 = c[0]; j2 >= 10; j2 /= 10, i++) ;
      if ((e = i + e * LOG_BASE - 1) > MAX_EXP) {
        n.c = n.e = null;
      } else if (e < MIN_EXP) {
        n.c = [n.e = 0];
      } else {
        n.e = e;
        n.c = c;
      }
      return n;
    }
    function resolveFormatOptions(options) {
      var key, resolved = {};
      for (key in FORMAT) {
        if (FORMAT.hasOwnProperty(key)) {
          resolved[key] = options.hasOwnProperty(key) ? options[key] : FORMAT[key];
        }
      }
      return resolved;
    }
    function round(x, sd, rm, r) {
      var d, i, j2, k, n, ni, rd, xc = x.c, pows10 = POWS_TEN;
      if (xc) {
        out: {
          for (d = 1, k = xc[0]; k >= 10; k /= 10, d++) ;
          i = sd - d;
          if (i < 0) {
            i += LOG_BASE;
            j2 = sd;
            n = xc[ni = 0];
            rd = mathfloor(n / pows10[d - j2 - 1] % 10);
          } else {
            ni = mathceil((i + 1) / LOG_BASE);
            if (ni >= xc.length) {
              if (r) {
                for (; xc.length <= ni; xc.push(0)) ;
                n = rd = 0;
                d = 1;
                i %= LOG_BASE;
                j2 = i - LOG_BASE + 1;
              } else {
                break out;
              }
            } else {
              n = k = xc[ni];
              for (d = 1; k >= 10; k /= 10, d++) ;
              i %= LOG_BASE;
              j2 = i - LOG_BASE + d;
              rd = j2 < 0 ? 0 : mathfloor(n / pows10[d - j2 - 1] % 10);
            }
          }
          r = r || sd < 0 || // Are there any non-zero digits after the rounding digit?
          // The expression  n % pows10[d - j - 1]  returns all digits of n to the right
          // of the digit at j, e.g. if n is 908714 and j is 2, the expression gives 714.
          xc[ni + 1] != null || (j2 < 0 ? n : n % pows10[d - j2 - 1]);
          r = rm < 4 ? (rd || r) && (rm == 0 || rm == (x.s < 0 ? 3 : 2)) : rd > 5 || rd == 5 && (rm == 4 || r || rm == 6 && // Check whether the digit to the left of the rounding digit is odd.
          (i > 0 ? j2 > 0 ? n / pows10[d - j2] : 0 : xc[ni - 1]) % 10 & 1 || rm == (x.s < 0 ? 8 : 7));
          if (sd < 1 || !xc[0]) {
            xc.length = 0;
            if (r) {
              sd -= x.e + 1;
              xc[0] = pows10[(LOG_BASE - sd % LOG_BASE) % LOG_BASE];
              x.e = -sd || 0;
            } else {
              xc[0] = x.e = 0;
            }
            return x;
          }
          if (i == 0) {
            xc.length = ni;
            k = 1;
            ni--;
          } else {
            xc.length = ni + 1;
            k = pows10[LOG_BASE - i];
            xc[ni] = j2 > 0 ? mathfloor(n / pows10[d - j2] % pows10[j2]) * k : 0;
          }
          if (r) {
            for (; ; ) {
              if (ni == 0) {
                for (i = 1, j2 = xc[0]; j2 >= 10; j2 /= 10, i++) ;
                j2 = xc[0] += k;
                for (k = 1; j2 >= 10; j2 /= 10, k++) ;
                if (i != k) {
                  x.e++;
                  if (xc[0] == BASE) xc[0] = 1;
                }
                break;
              } else {
                xc[ni] += k;
                if (xc[ni] != BASE) break;
                xc[ni--] = 0;
                k = 1;
              }
            }
          }
          for (i = xc.length; xc[--i] === 0; xc.pop()) ;
        }
        if (x.e > MAX_EXP) {
          x.c = x.e = null;
        } else if (x.e < MIN_EXP) {
          x.c = [x.e = 0];
        }
      }
      return x;
    }
    function valueOf(n) {
      var str, e = n.e;
      if (e === null) return n.toString();
      str = coeffToString(n.c);
      str = e <= TO_EXP_NEG || e >= TO_EXP_POS ? toExponential(str, e) : toFixedPoint(str, e, "0");
      return n.s < 0 ? "-" + str : str;
    }
    P.absoluteValue = P.abs = function() {
      var x = new BigNumber2(this);
      if (x.s < 0) x.s = 1;
      return x;
    };
    P.comparedTo = function(y, b) {
      return compare(this, new BigNumber2(y, b));
    };
    P.decimalPlaces = P.dp = function(dp, rm) {
      var c, n, v, x = this;
      if (dp != null) {
        return round(
          new BigNumber2(x),
          intCheck(dp, -MAX, MAX) + x.e + 1,
          rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8)
        );
      }
      if (!(c = x.c)) return null;
      n = ((v = c.length - 1) - bitFloor(this.e / LOG_BASE)) * LOG_BASE;
      if (v = c[v]) for (; v % 10 == 0; v /= 10, n--) ;
      if (n < 0) n = 0;
      return n;
    };
    P.dividedBy = P.div = function(y, b) {
      return div(this, new BigNumber2(y, b), DECIMAL_PLACES, ROUNDING_MODE);
    };
    P.dividedToIntegerBy = P.idiv = function(y, b) {
      return div(this, new BigNumber2(y, b), 0, 1);
    };
    P.exponentiatedBy = P.pow = function(n, m) {
      var half, isModExp, i, k, more, nIsBig, nIsNeg, nIsOdd, y, x = this;
      n = new BigNumber2(n);
      if (n.c && !n.isInteger()) {
        throw Error(bignumberError + "Exponent not an integer: " + valueOf(n));
      }
      if (m != null) m = new BigNumber2(m);
      nIsBig = n.e > 14;
      if (!x.c || !x.c[0] || x.c[0] == 1 && !x.e && x.c.length == 1 || !n.c || !n.c[0]) {
        y = new BigNumber2(Math.pow(+valueOf(x), nIsBig ? n.s * (2 - isOdd(n)) : +valueOf(n)));
        return m ? y.mod(m) : y;
      }
      nIsNeg = n.s < 0;
      if (m) {
        if (m.c ? !m.c[0] : !m.s) return new BigNumber2(NaN);
        isModExp = !nIsNeg && x.isInteger() && m.isInteger();
        if (isModExp) x = x.mod(m);
      } else if (n.e > 9 && (x.e > 0 || x.e < -1 || (x.e == 0 ? x.c[0] > 1 || nIsBig && x.c[1] >= 24e7 : x.c[0] < 8e13 || nIsBig && x.c[0] <= 9999975e7))) {
        k = x.s < 0 && isOdd(n) ? -0 : 0;
        if (x.e > -1) k = 1 / k;
        return new BigNumber2(nIsNeg ? 1 / k : k);
      } else if (POW_PRECISION) {
        k = mathceil(POW_PRECISION / LOG_BASE + 2);
      }
      if (nIsBig) {
        half = new BigNumber2(0.5);
        if (nIsNeg) n.s = 1;
        nIsOdd = isOdd(n);
      } else {
        i = Math.abs(+valueOf(n));
        nIsOdd = i % 2;
      }
      y = new BigNumber2(ONE);
      for (; ; ) {
        if (nIsOdd) {
          y = y.times(x);
          if (!y.c) break;
          if (k) {
            if (y.c.length > k) y.c.length = k;
          } else if (isModExp) {
            y = y.mod(m);
          }
        }
        if (i) {
          i = mathfloor(i / 2);
          if (i === 0) break;
          nIsOdd = i % 2;
        } else {
          n = n.times(half);
          round(n, n.e + 1, 1);
          if (n.e > 14) {
            nIsOdd = isOdd(n);
          } else {
            i = +valueOf(n);
            if (i === 0) break;
            nIsOdd = i % 2;
          }
        }
        x = x.times(x);
        if (k) {
          if (x.c && x.c.length > k) x.c.length = k;
        } else if (isModExp) {
          x = x.mod(m);
        }
      }
      if (isModExp) return y;
      if (nIsNeg) y = ONE.div(y);
      return m ? y.mod(m) : k ? round(y, POW_PRECISION, ROUNDING_MODE, more) : y;
    };
    P.integerValue = function(rm) {
      var n = new BigNumber2(this);
      return round(n, n.e + 1, rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8));
    };
    P.isEqualTo = P.eq = function(y, b) {
      return compare(this, new BigNumber2(y, b)) === 0;
    };
    P.isFinite = function() {
      return !!this.c;
    };
    P.isGreaterThan = P.gt = function(y, b) {
      return compare(this, new BigNumber2(y, b)) > 0;
    };
    P.isGreaterThanOrEqualTo = P.gte = function(y, b) {
      return (b = compare(this, new BigNumber2(y, b))) === 1 || b === 0;
    };
    P.isInteger = function() {
      return !!this.c && bitFloor(this.e / LOG_BASE) > this.c.length - 2;
    };
    P.isLessThan = P.lt = function(y, b) {
      return compare(this, new BigNumber2(y, b)) < 0;
    };
    P.isLessThanOrEqualTo = P.lte = function(y, b) {
      return (b = compare(this, new BigNumber2(y, b))) === -1 || b === 0;
    };
    P.isNaN = function() {
      return !this.s;
    };
    P.isNegative = function() {
      return this.s < 0;
    };
    P.isPositive = function() {
      return this.s > 0;
    };
    P.isZero = function() {
      return !!this.c && this.c[0] == 0;
    };
    P.minus = function(y, b) {
      var i, j2, t, xLTy, x = this, a = x.s;
      y = new BigNumber2(y, b);
      b = y.s;
      if (!a || !b) return new BigNumber2(NaN);
      if (a != b) {
        y.s = -b;
        return x.plus(y);
      }
      var xe = x.e / LOG_BASE, ye = y.e / LOG_BASE, xc = x.c, yc = y.c;
      if (!xe || !ye) {
        if (!xc || !yc) return xc ? (y.s = -b, y) : new BigNumber2(yc ? x : NaN);
        if (!xc[0] || !yc[0]) {
          return yc[0] ? (y.s = -b, y) : new BigNumber2(xc[0] ? x : (
            // IEEE 754 (2008) 6.3: n - n = -0 when rounding to -Infinity
            ROUNDING_MODE == 3 ? -0 : 0
          ));
        }
      }
      xe = bitFloor(xe);
      ye = bitFloor(ye);
      xc = xc.slice();
      if (a = xe - ye) {
        if (xLTy = a < 0) {
          a = -a;
          t = xc;
        } else {
          ye = xe;
          t = yc;
        }
        t.reverse();
        for (b = a; b--; t.push(0)) ;
        t.reverse();
      } else {
        j2 = (xLTy = (a = xc.length) < (b = yc.length)) ? a : b;
        for (a = b = 0; b < j2; b++) {
          if (xc[b] != yc[b]) {
            xLTy = xc[b] < yc[b];
            break;
          }
        }
      }
      if (xLTy) {
        t = xc;
        xc = yc;
        yc = t;
        y.s = -y.s;
      }
      b = (j2 = yc.length) - (i = xc.length);
      if (b > 0) for (; b--; xc[i++] = 0) ;
      b = BASE - 1;
      for (; j2 > a; ) {
        if (xc[--j2] < yc[j2]) {
          for (i = j2; i && !xc[--i]; xc[i] = b) ;
          --xc[i];
          xc[j2] += BASE;
        }
        xc[j2] -= yc[j2];
      }
      for (; xc[0] == 0; xc.splice(0, 1), --ye) ;
      if (!xc[0]) {
        y.s = ROUNDING_MODE == 3 ? -1 : 1;
        y.c = [y.e = 0];
        return y;
      }
      return normalise(y, xc, ye);
    };
    P.modulo = P.mod = function(y, b) {
      var q, s, x = this;
      y = new BigNumber2(y, b);
      if (!x.c || !y.s || y.c && !y.c[0]) {
        return new BigNumber2(NaN);
      } else if (!y.c || x.c && !x.c[0]) {
        return new BigNumber2(x);
      }
      if (MODULO_MODE == 9) {
        s = y.s;
        y.s = 1;
        q = div(x, y, 0, 3);
        y.s = s;
        q.s *= s;
      } else {
        q = div(x, y, 0, MODULO_MODE);
      }
      y = x.minus(q.times(y));
      if (!y.c[0] && MODULO_MODE == 1) y.s = x.s;
      return y;
    };
    P.multipliedBy = P.times = function(y, b) {
      var c, e, i, j2, k, m, xcL, xlo, xhi, ycL, ylo, yhi, zc, base, sqrtBase, x = this, xc = x.c, yc = (y = new BigNumber2(y, b)).c;
      if (!xc || !yc || !xc[0] || !yc[0]) {
        if (!x.s || !y.s || xc && !xc[0] && !yc || yc && !yc[0] && !xc) {
          y.c = y.e = y.s = null;
        } else {
          y.s *= x.s;
          if (!xc || !yc) {
            y.c = y.e = null;
          } else {
            y.c = [0];
            y.e = 0;
          }
        }
        return y;
      }
      e = bitFloor(x.e / LOG_BASE) + bitFloor(y.e / LOG_BASE);
      y.s *= x.s;
      xcL = xc.length;
      ycL = yc.length;
      if (xcL < ycL) {
        zc = xc;
        xc = yc;
        yc = zc;
        i = xcL;
        xcL = ycL;
        ycL = i;
      }
      for (i = xcL + ycL, zc = []; i--; zc.push(0)) ;
      base = BASE;
      sqrtBase = SQRT_BASE;
      for (i = ycL; --i >= 0; ) {
        c = 0;
        ylo = yc[i] % sqrtBase;
        yhi = yc[i] / sqrtBase | 0;
        for (k = xcL, j2 = i + k; j2 > i; ) {
          xlo = xc[--k] % sqrtBase;
          xhi = xc[k] / sqrtBase | 0;
          m = yhi * xlo + xhi * ylo;
          xlo = ylo * xlo + m % sqrtBase * sqrtBase + zc[j2] + c;
          c = (xlo / base | 0) + (m / sqrtBase | 0) + yhi * xhi;
          zc[j2--] = xlo % base;
        }
        zc[j2] = c;
      }
      if (c) {
        ++e;
      } else {
        zc.splice(0, 1);
      }
      return normalise(y, zc, e);
    };
    P.negated = function() {
      var x = new BigNumber2(this);
      x.s = -x.s || null;
      return x;
    };
    P.plus = function(y, b) {
      var t, x = this, a = x.s;
      y = new BigNumber2(y, b);
      b = y.s;
      if (!a || !b) return new BigNumber2(NaN);
      if (a != b) {
        y.s = -b;
        return x.minus(y);
      }
      var xe = x.e / LOG_BASE, ye = y.e / LOG_BASE, xc = x.c, yc = y.c;
      if (!xe || !ye) {
        if (!xc || !yc) return new BigNumber2(a / 0);
        if (!xc[0] || !yc[0]) return yc[0] ? y : new BigNumber2(xc[0] ? x : a * 0);
      }
      xe = bitFloor(xe);
      ye = bitFloor(ye);
      xc = xc.slice();
      if (a = xe - ye) {
        if (a > 0) {
          ye = xe;
          t = yc;
        } else {
          a = -a;
          t = xc;
        }
        t.reverse();
        for (; a--; t.push(0)) ;
        t.reverse();
      }
      a = xc.length;
      b = yc.length;
      if (a - b < 0) {
        t = yc;
        yc = xc;
        xc = t;
        b = a;
      }
      for (a = 0; b; ) {
        a = (xc[--b] = xc[b] + yc[b] + a) / BASE | 0;
        xc[b] = BASE === xc[b] ? 0 : xc[b] % BASE;
      }
      if (a) {
        xc = [a].concat(xc);
        ++ye;
      }
      return normalise(y, xc, ye);
    };
    P.precision = P.sd = function(sd, rm) {
      var c, n, v, x = this;
      if (sd != null && sd !== !!sd) {
        return round(
          new BigNumber2(x),
          intCheck(sd, 1, MAX),
          rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8)
        );
      }
      if (!(c = x.c)) return null;
      v = c.length - 1;
      n = v * LOG_BASE + 1;
      if (v = c[v]) {
        for (; v % 10 == 0; v /= 10, n--) ;
        for (v = c[0]; v >= 10; v /= 10, n++) ;
      }
      if (sd && x.e + 1 > n) n = x.e + 1;
      return n;
    };
    P.shiftedBy = function(k) {
      return this.times("1e" + intCheck(k, -MAX_SAFE_INTEGER, MAX_SAFE_INTEGER));
    };
    P.squareRoot = P.sqrt = function() {
      var m, n, r, rep, t, x = this, c = x.c, s = x.s, e = x.e, dp = DECIMAL_PLACES + 4, half = new BigNumber2("0.5");
      if (s !== 1 || !c || !c[0]) {
        return new BigNumber2(!s || s < 0 && (!c || c[0]) ? NaN : c ? x : 1 / 0);
      }
      s = Math.sqrt(+valueOf(x));
      if (s == 0 || s == 1 / 0) {
        n = coeffToString(c);
        if ((n.length + e) % 2 == 0) n += "0";
        s = Math.sqrt(+n);
        e = bitFloor((e + 1) / 2) - (e < 0 || e % 2);
        if (s == 1 / 0) {
          n = "5e" + e;
        } else {
          n = s.toExponential();
          n = n.slice(0, n.indexOf("e") + 1) + e;
        }
        r = new BigNumber2(n);
      } else {
        r = new BigNumber2(s + "");
      }
      if (r.c[0]) {
        e = r.e;
        s = e + dp;
        if (s < 3) s = 0;
        for (; ; ) {
          t = r;
          r = half.times(t.plus(div(x, t, dp, 1)));
          if (coeffToString(t.c).slice(0, s) === (n = coeffToString(r.c)).slice(0, s)) {
            if (r.e < e) --s;
            n = n.slice(s - 3, s + 1);
            if (n == "9999" || !rep && n == "4999") {
              if (!rep) {
                round(t, t.e + DECIMAL_PLACES + 2, 0);
                if (t.times(t).eq(x)) {
                  r = t;
                  break;
                }
              }
              dp += 4;
              s += 4;
              rep = 1;
            } else {
              if (!+n || !+n.slice(1) && n.charAt(0) == "5") {
                round(r, r.e + DECIMAL_PLACES + 2, 1);
                m = !r.times(r).eq(x);
              }
              break;
            }
          }
        }
      }
      return round(r, r.e + DECIMAL_PLACES + 1, ROUNDING_MODE, m);
    };
    if (typeof BigInt == "function") {
      P.toBigInt = function(rm) {
        var x = this;
        if (!x.c) return null;
        return BigInt(format(x, x.e + 1, rm));
      };
    }
    P.toExponential = function(dp, rm) {
      return format(this, dp == null ? dp : intCheck(dp, 0, MAX) + 1, rm, 1);
    };
    P.toFixed = function(dp, rm) {
      return format(this, dp == null ? dp : intCheck(dp, -MAX, MAX) + this.e + 1, rm);
    };
    P.toFormat = function(dp, rm, options) {
      var isNeg, min, max, str, x = this;
      if (options == null) {
        options = FORMAT;
        if (dp != null) {
          if (rm != null) {
            if (typeof rm == "object") {
              options = resolveFormatOptions(rm);
              rm = null;
            }
          } else if (typeof dp == "object" && !isArray(dp)) {
            options = resolveFormatOptions(dp);
            dp = rm = null;
          }
        }
      } else if (typeof options != "object") {
        throw Error(bignumberError + "Argument not an object: " + options);
      } else {
        options = resolveFormatOptions(options);
      }
      if (dp != null) {
        if (isArray(dp) && dp.length <= 2) {
          min = dp[0];
          max = dp[1];
          dp = x.dp();
          if (max != null && dp > intCheck(max, 0, MAX)) dp = max;
          if (min != null && intCheck(min, 0, MAX) !== 0) {
            if (max != null && min > max) {
              throw Error(bignumberError + "Minimum must not exceed maximum");
            }
            if (dp < min) dp = min;
          }
        } else {
          intCheck(dp, -MAX, MAX);
        }
      }
      str = x.toFixed(dp, rm);
      isNeg = str.charCodeAt(0) === 45;
      if (isNeg) str = str.slice(1);
      if (x.c) {
        var i, arr = str.split("."), g1 = +options.groupSize, g2 = +options.secondaryGroupSize, groupSeparator = options.groupSeparator || "", intPart = arr[0], fractionPart = arr[1], len = intPart.length;
        if (g2) {
          i = g1;
          g1 = g2;
          g2 = i;
          len -= i;
        }
        if (g1 > 0 && len > 0) {
          i = len % g1 || g1;
          str = intPart.substr(0, i);
          for (; i < len; i += g1) {
            str += groupSeparator + intPart.substr(i, g1);
          }
          if (g2 > 0) str += groupSeparator + intPart.slice(i);
        } else {
          str = intPart;
        }
        if (fractionPart) {
          i = +options.fractionGroupSize;
          if (i) {
            fractionPart = fractionPart.replace(
              new RegExp("\\d{" + i + "}\\B", "g"),
              "$&" + (options.fractionGroupSeparator || "")
            );
          }
          str += (options.decimalSeparator || "") + fractionPart;
        }
      }
      return (options.prefix || "") + (isNeg ? options.negativeSign || "" : x.s > 0 ? options.positiveSign || "" : "") + str + (options.suffix || "");
    };
    P.toFraction = function(md) {
      var d, d0, d1, d2, e, exp, n, n0, n1, q, r, s, xd, xn, x = this, xc = x.c;
      if (md != null) {
        n = new BigNumber2(md);
        if (!n.isInteger() && (n.c || n.s !== 1) || n.lt(ONE)) {
          throw Error(bignumberError + "Argument " + (n.isInteger() ? "out of range: " : "not an integer: ") + valueOf(n));
        }
      }
      if (!xc) {
        return [new BigNumber2(x.s || 0), new BigNumber2(0)];
      }
      d = new BigNumber2(ONE);
      n1 = d0 = new BigNumber2(ONE);
      d1 = n0 = new BigNumber2(ONE);
      s = coeffToString(xc);
      e = d.e = s.length - x.e - 1;
      d.c[0] = POWS_TEN[(exp = e % LOG_BASE) < 0 ? LOG_BASE + exp : exp];
      md = !md || n.comparedTo(d) > 0 ? e > 0 ? d : n1 : n;
      exp = MAX_EXP;
      MAX_EXP = 1 / 0;
      n = new BigNumber2(s);
      xn = n;
      xd = d;
      n0.c[0] = 0;
      for (; ; ) {
        q = div(n, d, 0, 1);
        d2 = d0.plus(q.times(d1));
        if (d2.comparedTo(md) == 1) break;
        d0 = d1;
        d1 = d2;
        n1 = n0.plus(q.times(d2 = n1));
        n0 = d2;
        d = n.minus(q.times(d2 = d));
        n = d2;
      }
      d2 = div(md.minus(d0), d1, 0, 1);
      n0 = n0.plus(d2.times(n1));
      d0 = d0.plus(d2.times(d1));
      r = n1.times(xd).minus(xn.times(d1)).abs().times(d0).comparedTo(
        n0.times(xd).minus(xn.times(d0)).abs().times(d1)
      ) < 1 ? [n1, d1] : [n0, d0];
      r[0].s = x.s;
      MAX_EXP = exp;
      return r;
    };
    P.toNumber = function() {
      return +valueOf(this);
    };
    P.toObject = function() {
      var x = this;
      return {
        c: x.c ? x.c.slice() : null,
        e: x.e,
        s: x.s
      };
    };
    P.toPrecision = function(sd, rm) {
      return format(this, sd == null ? sd : intCheck(sd, 1, MAX), rm, 2);
    };
    P.toString = function(b) {
      var str, n = this, s = n.s, e = n.e;
      if (e === null) {
        if (s) {
          str = "Infinity";
          if (s < 0) str = "-" + str;
        } else {
          str = "NaN";
        }
      } else {
        if (b == null) {
          str = e <= TO_EXP_NEG || e >= TO_EXP_POS ? toExponential(coeffToString(n.c), e) : toFixedPoint(coeffToString(n.c), e, "0");
        } else {
          intCheck(b, 2, ALPHABET.length, "Base");
          str = convertBase(toFixedPoint(coeffToString(n.c), e, "0"), 10, b, s, true);
        }
        if (s < 0 && n.c[0]) str = "-" + str;
      }
      return str;
    };
    P.valueOf = P.toJSON = function() {
      return valueOf(this);
    };
    P._isBigNumber = true;
    if (configObject != null) BigNumber2.set(configObject);
    return BigNumber2;
  }
  function bitFloor(n) {
    var i = n | 0;
    return n > 0 || n === i ? i : i - 1;
  }
  function coeffToString(a) {
    var s, z, i = 1, j2 = a.length, r = a[0] + "";
    for (; i < j2; ) {
      s = a[i++] + "";
      z = LOG_BASE - s.length;
      for (; z--; s = "0" + s) ;
      r += s;
    }
    for (j2 = r.length; r.charCodeAt(--j2) === 48; ) ;
    return r.slice(0, j2 + 1 || 1);
  }
  function compare(x, y) {
    var a, b, xc = x.c, yc = y.c, i = x.s, j2 = y.s, k = x.e, l = y.e;
    if (!i || !j2) return null;
    a = xc && !xc[0];
    b = yc && !yc[0];
    if (a || b) return a ? b ? 0 : -j2 : i;
    if (i != j2) return i;
    a = i < 0;
    b = k == l;
    if (!xc || !yc) return b ? 0 : !xc ^ a ? 1 : -1;
    if (!b) return k > l ^ a ? 1 : -1;
    j2 = (k = xc.length) < (l = yc.length) ? k : l;
    for (i = 0; i < j2; i++) if (xc[i] != yc[i]) return xc[i] > yc[i] ^ a ? 1 : -1;
    return k == l ? 0 : k > l ^ a ? 1 : -1;
  }
  function intCheck(n, min, max, name) {
    if (n < min || n > max || n !== mathfloor(n)) {
      throw Error(bignumberError + (name || "Argument") + (typeof n == "number" ? n < min || n > max ? " out of range: " : " not an integer: " : " not a primitive number: ") + String(n));
    }
    return n;
  }
  function isArray(obj) {
    return {}.toString.call(obj) == "[object Array]";
  }
  function isOdd(n) {
    var k = n.c.length - 1;
    return bitFloor(n.e / LOG_BASE) == k && n.c[k] % 2 != 0;
  }
  function toExponential(str, e) {
    return (str.length > 1 ? str.charAt(0) + "." + str.slice(1) : str) + (e < 0 ? "e" : "e+") + e;
  }
  function toFixedPoint(str, e, z) {
    var len, zs;
    if (e < 0) {
      for (zs = z + "."; ++e; zs += z) ;
      str = zs + str;
    } else {
      len = str.length;
      if (++e > len) {
        for (zs = z, e -= len; --e; zs += z) ;
        str += zs;
      } else if (e < len) {
        str = str.slice(0, e) + "." + str.slice(e);
      }
    }
    return str;
  }
  var bignumber_default = BigNumber;

  // node_modules/i18n-js/dist/import/helpers/expandRoundMode.js
  var RoundingModeMap;
  (function(RoundingModeMap2) {
    RoundingModeMap2[RoundingModeMap2["up"] = bignumber_default.ROUND_UP] = "up";
    RoundingModeMap2[RoundingModeMap2["down"] = bignumber_default.ROUND_DOWN] = "down";
    RoundingModeMap2[RoundingModeMap2["truncate"] = bignumber_default.ROUND_DOWN] = "truncate";
    RoundingModeMap2[RoundingModeMap2["halfUp"] = bignumber_default.ROUND_HALF_UP] = "halfUp";
    RoundingModeMap2[RoundingModeMap2["default"] = bignumber_default.ROUND_HALF_UP] = "default";
    RoundingModeMap2[RoundingModeMap2["halfDown"] = bignumber_default.ROUND_HALF_DOWN] = "halfDown";
    RoundingModeMap2[RoundingModeMap2["halfEven"] = bignumber_default.ROUND_HALF_EVEN] = "halfEven";
    RoundingModeMap2[RoundingModeMap2["banker"] = bignumber_default.ROUND_HALF_EVEN] = "banker";
    RoundingModeMap2[RoundingModeMap2["ceiling"] = bignumber_default.ROUND_CEIL] = "ceiling";
    RoundingModeMap2[RoundingModeMap2["ceil"] = bignumber_default.ROUND_CEIL] = "ceil";
    RoundingModeMap2[RoundingModeMap2["floor"] = bignumber_default.ROUND_FLOOR] = "floor";
  })(RoundingModeMap || (RoundingModeMap = {}));
  function expandRoundMode(roundMode) {
    var _a;
    return (_a = RoundingModeMap[roundMode]) !== null && _a !== void 0 ? _a : RoundingModeMap.default;
  }

  // node_modules/i18n-js/dist/import/helpers/formatNumber.js
  var import_repeat = __toESM(require_repeat());

  // node_modules/i18n-js/dist/import/helpers/roundNumber.js
  function digitCount(numeric) {
    if (numeric.isZero()) {
      return 1;
    }
    return Math.floor(Math.log10(numeric.abs().toNumber()) + 1);
  }
  function getAbsolutePrecision(numeric, { precision, significant }) {
    if (significant && precision !== null && precision > 0) {
      return precision - digitCount(numeric);
    }
    return precision;
  }
  function roundNumber(numeric, options) {
    const precision = getAbsolutePrecision(numeric, options);
    if (precision === null) {
      return numeric.toString();
    }
    const roundMode = expandRoundMode(options.roundMode);
    if (precision >= 0) {
      return numeric.toFixed(precision, roundMode);
    }
    const rounder = Math.pow(10, Math.abs(precision));
    numeric = new bignumber_default(numeric.div(rounder).toFixed(0, roundMode)).times(rounder);
    return numeric.toString();
  }

  // node_modules/i18n-js/dist/import/helpers/parseBigNumber.js
  function parseBigNumber(input, raise = false) {
    let output = bignumber_default(NaN);
    try {
      output = new bignumber_default(input);
    } catch (_a) {
      if (raise && output.isNaN()) {
        throw new Error(`"${input}" is not a valid numeric value`);
      }
    }
    return output;
  }

  // node_modules/i18n-js/dist/import/helpers/formatNumber.js
  function replaceInFormat(format, { formattedNumber, unit }) {
    return format.replace("%n", formattedNumber).replace("%u", unit);
  }
  function computeSignificand({ significand, whole, precision }) {
    if (whole === "0" || precision === null) {
      return significand;
    }
    const limit = Math.max(0, precision - whole.length);
    return (significand !== null && significand !== void 0 ? significand : "").substr(0, limit);
  }
  function formatNumber(input, options) {
    var _a, _b, _c;
    const originalNumber = parseBigNumber(input, options.raise);
    const roundedNumber = roundNumber(originalNumber, options);
    const numeric = new bignumber_default(roundedNumber);
    const isNegative = numeric.lt(0);
    const isZero = numeric.isZero();
    let [whole, significand] = roundedNumber.split(".");
    const buffer = [];
    let formattedNumber;
    const positiveFormat = (_a = options.format) !== null && _a !== void 0 ? _a : "%n";
    const negativeFormat = (_b = options.negativeFormat) !== null && _b !== void 0 ? _b : `-${positiveFormat}`;
    const format = isNegative && !isZero ? negativeFormat : positiveFormat;
    whole = whole.replace("-", "");
    while (whole.length > 0) {
      buffer.unshift(whole.substr(Math.max(0, whole.length - 3), 3));
      whole = whole.substr(0, whole.length - 3);
    }
    whole = buffer.join("");
    formattedNumber = buffer.join(options.delimiter);
    if (options.significant) {
      significand = computeSignificand({
        whole,
        significand,
        precision: options.precision
      });
    } else {
      significand = significand !== null && significand !== void 0 ? significand : (0, import_repeat.default)("0", (_c = options.precision) !== null && _c !== void 0 ? _c : 0);
    }
    if (options.stripInsignificantZeros && significand) {
      significand = significand.replace(/0+$/, "");
    }
    if (originalNumber.isNaN()) {
      formattedNumber = input.toString();
    }
    if (significand && originalNumber.isFinite()) {
      formattedNumber += (options.separator || ".") + significand;
    }
    return replaceInFormat(format, {
      formattedNumber,
      unit: options.unit
    });
  }

  // node_modules/i18n-js/dist/import/helpers/getFullScope.js
  function getFullScope(i18n, scope, options) {
    let result = "";
    if (scope instanceof String || typeof scope === "string") {
      result = scope;
    }
    if (scope instanceof Array) {
      result = scope.join(i18n.defaultSeparator);
    }
    if (options.scope) {
      result = [options.scope, result].join(i18n.defaultSeparator);
    }
    return result;
  }

  // node_modules/i18n-js/dist/import/helpers/inferType.js
  function inferType(instance) {
    var _a, _b;
    if (instance === null) {
      return "null";
    }
    const type = typeof instance;
    if (type !== "object") {
      return type;
    }
    return ((_b = (_a = instance === null || instance === void 0 ? void 0 : instance.constructor) === null || _a === void 0 ? void 0 : _a.name) === null || _b === void 0 ? void 0 : _b.toLowerCase()) || "object";
  }

  // node_modules/i18n-js/dist/import/helpers/interpolate.js
  function interpolate2(i18n, message, options) {
    options = Object.keys(options).reduce((buffer, key) => {
      buffer[i18n.transformKey(key)] = options[key];
      return buffer;
    }, {});
    const matches = message.match(i18n.placeholder);
    if (!matches) {
      return message;
    }
    while (matches.length) {
      let value;
      const placeholder = matches.shift();
      const name = placeholder.replace(i18n.placeholder, "$1");
      if (isSet(options[name])) {
        value = options[name].toString().replace(/\$/gm, "_#$#_");
      } else if (name in options) {
        value = i18n.nullPlaceholder(i18n, placeholder, message, options);
      } else {
        value = i18n.missingPlaceholder(i18n, placeholder, message, options);
      }
      const regex = new RegExp(placeholder.replace(/\{/gm, "\\{").replace(/\}/gm, "\\}"), "g");
      message = message.replace(regex, value);
    }
    return message.replace(/_#\$#_/g, "$");
  }

  // node_modules/i18n-js/dist/import/helpers/lookup.js
  function lookup(i18n, scope, options = {}) {
    options = Object.assign({}, options);
    const locale = "locale" in options ? options.locale : i18n.locale;
    const localeType = inferType(locale);
    const locales = i18n.locales.get(localeType === "string" ? locale : typeof locale).slice();
    const keys = getFullScope(i18n, scope, options).split(i18n.defaultSeparator).map((component) => i18n.transformKey(component));
    const entries = locales.map((locale2) => keys.reduce((path2, key) => path2 && path2[key], i18n.translations[locale2]));
    entries.push(options.defaultValue);
    return entries.find((entry) => isSet(entry));
  }

  // node_modules/i18n-js/dist/import/helpers/numberToDelimited.js
  function numberToDelimited(input, options) {
    const numeric = parseBigNumber(input, options.raise);
    if (!numeric.isFinite()) {
      return input.toString();
    }
    if (!options.delimiterPattern.global) {
      throw new Error(`options.delimiterPattern must be a global regular expression; received ${options.delimiterPattern}`);
    }
    let [left, right] = numeric.toString().split(".");
    left = left.replace(options.delimiterPattern, (digitToDelimiter) => `${digitToDelimiter}${options.delimiter}`);
    return [left, right].filter(Boolean).join(options.separator);
  }

  // node_modules/i18n-js/dist/import/helpers/numberToHuman.js
  var import_sortBy = __toESM(require_sortBy());
  var import_zipObject = __toESM(require_zipObject());
  var DECIMAL_UNITS = {
    "0": "unit",
    "1": "ten",
    "2": "hundred",
    "3": "thousand",
    "6": "million",
    "9": "billion",
    "12": "trillion",
    "15": "quadrillion",
    "-1": "deci",
    "-2": "centi",
    "-3": "mili",
    "-6": "micro",
    "-9": "nano",
    "-12": "pico",
    "-15": "femto"
  };
  var INVERTED_DECIMAL_UNITS = (0, import_zipObject.default)(Object.values(DECIMAL_UNITS), Object.keys(DECIMAL_UNITS).map((key) => parseInt(key, 10)));
  function numberToHuman(i18n, input, options) {
    const roundOptions = {
      roundMode: options.roundMode,
      precision: options.precision,
      significant: options.significant
    };
    let units;
    if (inferType(options.units) === "string") {
      const scope = options.units;
      units = lookup(i18n, scope);
      if (!units) {
        throw new Error(`The scope "${i18n.locale}${i18n.defaultSeparator}${getFullScope(i18n, scope, {})}" couldn't be found`);
      }
    } else {
      units = options.units;
    }
    let formattedNumber = roundNumber(parseBigNumber(input, options.raise), roundOptions);
    const unitExponents = (units2) => (0, import_sortBy.default)(Object.keys(units2).map((name) => INVERTED_DECIMAL_UNITS[name]), (numeric) => numeric * -1);
    const calculateExponent = (num, units2) => {
      const exponent2 = num.isZero() ? 0 : Math.floor(Math.log10(num.abs().toNumber()));
      return unitExponents(units2).find((exp) => exponent2 >= exp) || 0;
    };
    const determineUnit = (units2, exponent2) => {
      const expName = DECIMAL_UNITS[exponent2.toString()];
      return units2[expName] || "";
    };
    const exponent = calculateExponent(new bignumber_default(formattedNumber), units);
    let unit = determineUnit(units, exponent);
    formattedNumber = roundNumber(new bignumber_default(formattedNumber).div(Math.pow(10, exponent)), roundOptions);
    let [whole, significand] = formattedNumber.split(".");
    if (options.stripInsignificantZeros) {
      significand = (significand || "").replace(/0+$/, "");
    }
    formattedNumber = whole;
    if (significand) {
      formattedNumber += `${options.separator}${significand}`;
    }
    if (unit && typeof unit === "object") {
      const count = parseFloat(formattedNumber.replace(options.separator, "."));
      const pluralizer = i18n.pluralization.get(i18n.locale);
      const keys = pluralizer(i18n, count);
      for (const key of keys) {
        if (unit[key] !== void 0) {
          unit = unit[key];
          break;
        }
      }
    }
    return options.format.replace("%n", formattedNumber || "0").replace("%u", unit).trim();
  }

  // node_modules/i18n-js/dist/import/helpers/numberToHumanSize.js
  var STORAGE_UNITS = ["byte", "kb", "mb", "gb", "tb", "pb", "eb"];
  function numberToHumanSize(i18n, input, options) {
    const roundMode = expandRoundMode(options.roundMode);
    const base = 1024;
    const num = parseBigNumber(input, options.raise).abs();
    const smallerThanBase = num.lt(base);
    let numberToBeFormatted;
    const computeExponent = (numeric, units) => {
      const max = units.length - 1;
      const exp = new bignumber_default(Math.log(numeric.toNumber())).div(Math.log(base)).integerValue(bignumber_default.ROUND_DOWN).toNumber();
      return Math.min(max, exp);
    };
    const storageUnitKey = (units) => {
      const keyEnd = smallerThanBase ? "byte" : units[exponent];
      return `number.human.storage_units.units.${keyEnd}`;
    };
    const exponent = computeExponent(num, STORAGE_UNITS);
    if (smallerThanBase) {
      numberToBeFormatted = num.integerValue();
    } else {
      numberToBeFormatted = new bignumber_default(roundNumber(num.div(Math.pow(base, exponent)), {
        significant: options.significant,
        precision: options.precision,
        roundMode: options.roundMode
      }));
    }
    const format = i18n.translate("number.human.storage_units.format", {
      defaultValue: "%n %u"
    });
    const unit = i18n.translate(storageUnitKey(STORAGE_UNITS), {
      count: num.integerValue().toNumber()
    });
    let formattedNumber = numberToBeFormatted.toFixed(options.precision, roundMode);
    if (options.stripInsignificantZeros) {
      formattedNumber = formattedNumber.replace(/(\..*?)0+$/, "$1").replace(/\.$/, "");
    }
    return format.replace("%n", formattedNumber).replace("%u", unit);
  }

  // node_modules/i18n-js/dist/import/helpers/parseDate.js
  function parseDate(input) {
    if (input instanceof Date) {
      return input;
    }
    if (typeof input === "number") {
      const date2 = /* @__PURE__ */ new Date();
      date2.setTime(input);
      return date2;
    }
    const matches = new String(input).match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2})(?:[.,](\d{1,3}))?)?(Z|\+00:?00)?/);
    if (matches) {
      const parts = matches.slice(1, 8).map((match) => parseInt(match, 10) || 0);
      parts[1] -= 1;
      const [year, month, day, hour, minute, second, milliseconds] = parts;
      const timezone = matches[8];
      if (timezone) {
        return new Date(Date.UTC(year, month, day, hour, minute, second, milliseconds));
      } else {
        return new Date(year, month, day, hour, minute, second, milliseconds);
      }
    }
    if (input.match(/([A-Z][a-z]{2}) ([A-Z][a-z]{2}) (\d+) (\d+:\d+:\d+) ([+-]\d+) (\d+)/)) {
      const date2 = /* @__PURE__ */ new Date();
      date2.setTime(Date.parse([RegExp.$1, RegExp.$2, RegExp.$3, RegExp.$6, RegExp.$4, RegExp.$5].join(" ")));
    }
    const date = /* @__PURE__ */ new Date();
    date.setTime(Date.parse(input));
    return date;
  }

  // node_modules/i18n-js/dist/import/helpers/pluralize.js
  function pluralize({ i18n, count, scope, options, baseScope }) {
    options = Object.assign({}, options);
    let translations;
    let message;
    if (typeof scope === "object" && scope) {
      translations = scope;
    } else {
      translations = lookup(i18n, scope, options);
    }
    if (!translations) {
      return i18n.missingTranslation.get(scope, options);
    }
    const pluralizer = i18n.pluralization.get(options.locale);
    const keys = pluralizer(i18n, count);
    const missingKeys = [];
    while (keys.length) {
      const key = keys.shift();
      if (isSet(translations[key])) {
        message = translations[key];
        break;
      }
      missingKeys.push(key);
    }
    if (!isSet(message)) {
      return i18n.missingTranslation.get(baseScope.split(i18n.defaultSeparator).concat([missingKeys[0]]), options);
    }
    options.count = count;
    return i18n.interpolate(i18n, message, options);
  }

  // node_modules/i18n-js/dist/import/helpers/strftime.js
  var DEFAULT_OPTIONS = {
    meridian: { am: "AM", pm: "PM" },
    dayNames: [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ],
    abbrDayNames: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    monthNames: [
      null,
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ],
    abbrMonthNames: [
      null,
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec"
    ]
  };
  function strftime(date, format, options = {}) {
    const { abbrDayNames, dayNames, abbrMonthNames, monthNames, meridian: AM_PM, utc } = Object.assign(Object.assign({}, DEFAULT_OPTIONS), options);
    if (isNaN(date.getTime())) {
      throw new Error("strftime() requires a valid date object, but received an invalid date.");
    }
    const weekDay = utc ? date.getUTCDay() : date.getDay();
    const day = utc ? date.getUTCDate() : date.getDate();
    const year = utc ? date.getUTCFullYear() : date.getFullYear();
    const month = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
    const hour = utc ? date.getUTCHours() : date.getHours();
    let hour12 = hour;
    const meridian = hour > 11 ? "pm" : "am";
    const secs = utc ? date.getUTCSeconds() : date.getSeconds();
    const mins = utc ? date.getUTCMinutes() : date.getMinutes();
    const offset = utc ? 0 : date.getTimezoneOffset();
    const absOffsetHours = Math.floor(Math.abs(offset / 60));
    const absOffsetMinutes = Math.abs(offset) - absOffsetHours * 60;
    const timezoneoffset = (offset > 0 ? "-" : "+") + (absOffsetHours.toString().length < 2 ? "0" + absOffsetHours : absOffsetHours) + (absOffsetMinutes.toString().length < 2 ? "0" + absOffsetMinutes : absOffsetMinutes);
    if (hour12 > 12) {
      hour12 = hour12 - 12;
    } else if (hour12 === 0) {
      hour12 = 12;
    }
    format = format.replace("%a", abbrDayNames[weekDay]);
    format = format.replace("%A", dayNames[weekDay]);
    format = format.replace("%b", abbrMonthNames[month]);
    format = format.replace("%B", monthNames[month]);
    format = format.replace("%d", day.toString().padStart(2, "0"));
    format = format.replace("%e", day.toString());
    format = format.replace("%-d", day.toString());
    format = format.replace("%H", hour.toString().padStart(2, "0"));
    format = format.replace("%-H", hour.toString());
    format = format.replace("%k", hour.toString());
    format = format.replace("%I", hour12.toString().padStart(2, "0"));
    format = format.replace("%-I", hour12.toString());
    format = format.replace("%l", hour12.toString());
    format = format.replace("%m", month.toString().padStart(2, "0"));
    format = format.replace("%-m", month.toString());
    format = format.replace("%M", mins.toString().padStart(2, "0"));
    format = format.replace("%-M", mins.toString());
    format = format.replace("%p", AM_PM[meridian]);
    format = format.replace("%P", AM_PM[meridian].toLowerCase());
    format = format.replace("%S", secs.toString().padStart(2, "0"));
    format = format.replace("%-S", secs.toString());
    format = format.replace("%w", weekDay.toString());
    format = format.replace("%y", year.toString().padStart(2, "0").substr(-2));
    format = format.replace("%-y", year.toString().padStart(2, "0").substr(-2).replace(/^0+/, ""));
    format = format.replace("%Y", year.toString());
    format = format.replace(/%z/i, timezoneoffset);
    return format;
  }

  // node_modules/i18n-js/dist/import/helpers/timeAgoInWords.js
  var import_range = __toESM(require_range());
  var within = (start2, end, actual) => actual >= start2 && actual <= end;
  function timeAgoInWords(i18n, fromTime, toTime, options = {}) {
    const scope = options.scope || "datetime.distance_in_words";
    const t = (name, count = 0) => i18n.t(name, { count, scope });
    fromTime = parseDate(fromTime);
    toTime = parseDate(toTime);
    let fromInSeconds = fromTime.getTime() / 1e3;
    let toInSeconds = toTime.getTime() / 1e3;
    if (fromInSeconds > toInSeconds) {
      [fromTime, toTime, fromInSeconds, toInSeconds] = [
        toTime,
        fromTime,
        toInSeconds,
        fromInSeconds
      ];
    }
    const distanceInSeconds = Math.round(toInSeconds - fromInSeconds);
    const distanceInMinutes = Math.round((toInSeconds - fromInSeconds) / 60);
    const distanceInHours = distanceInMinutes / 60;
    const distanceInDays = distanceInHours / 24;
    const distanceInHoursRounded = Math.round(distanceInMinutes / 60);
    const distanceInDaysRounded = Math.round(distanceInDays);
    const distanceInMonthsRounded = Math.round(distanceInDaysRounded / 30);
    if (within(0, 1, distanceInMinutes)) {
      if (!options.includeSeconds) {
        return distanceInMinutes === 0 ? t("less_than_x_minutes", 1) : t("x_minutes", distanceInMinutes);
      }
      if (within(0, 4, distanceInSeconds)) {
        return t("less_than_x_seconds", 5);
      }
      if (within(5, 9, distanceInSeconds)) {
        return t("less_than_x_seconds", 10);
      }
      if (within(10, 19, distanceInSeconds)) {
        return t("less_than_x_seconds", 20);
      }
      if (within(20, 39, distanceInSeconds)) {
        return t("half_a_minute");
      }
      if (within(40, 59, distanceInSeconds)) {
        return t("less_than_x_minutes", 1);
      }
      return t("x_minutes", 1);
    }
    if (within(2, 44, distanceInMinutes)) {
      return t("x_minutes", distanceInMinutes);
    }
    if (within(45, 89, distanceInMinutes)) {
      return t("about_x_hours", 1);
    }
    if (within(90, 1439, distanceInMinutes)) {
      return t("about_x_hours", distanceInHoursRounded);
    }
    if (within(1440, 2519, distanceInMinutes)) {
      return t("x_days", 1);
    }
    if (within(2520, 43199, distanceInMinutes)) {
      return t("x_days", distanceInDaysRounded);
    }
    if (within(43200, 86399, distanceInMinutes)) {
      return t("about_x_months", Math.round(distanceInMinutes / 43200));
    }
    if (within(86400, 525599, distanceInMinutes)) {
      return t("x_months", distanceInMonthsRounded);
    }
    let fromYear = fromTime.getFullYear();
    if (fromTime.getMonth() + 1 >= 3) {
      fromYear += 1;
    }
    let toYear = toTime.getFullYear();
    if (toTime.getMonth() + 1 < 3) {
      toYear -= 1;
    }
    const leapYears = fromYear > toYear ? 0 : (0, import_range.default)(fromYear, toYear).filter((year) => new Date(year, 1, 29).getMonth() == 1).length;
    const minutesInYear = 525600;
    const minuteOffsetForLeapYear = leapYears * 1440;
    const minutesWithOffset = distanceInMinutes - minuteOffsetForLeapYear;
    const distanceInYears = Math.trunc(minutesWithOffset / minutesInYear);
    const diff = parseFloat((minutesWithOffset / minutesInYear - distanceInYears).toPrecision(3));
    if (diff < 0.25) {
      return t("about_x_years", distanceInYears);
    }
    if (diff < 0.75) {
      return t("over_x_years", distanceInYears);
    }
    return t("almost_x_years", distanceInYears + 1);
  }

  // node_modules/i18n-js/dist/import/MissingTranslation.js
  var guessStrategy = function(i18n, scope) {
    if (scope instanceof Array) {
      scope = scope.join(i18n.defaultSeparator);
    }
    const message = scope.split(i18n.defaultSeparator).slice(-1)[0];
    return i18n.missingTranslationPrefix + message.replace("_", " ").replace(/([a-z])([A-Z])/g, (_match, p1, p2) => `${p1} ${p2.toLowerCase()}`);
  };
  var messageStrategy = (i18n, scope, options) => {
    const fullScope = getFullScope(i18n, scope, options);
    const locale = "locale" in options ? options.locale : i18n.locale;
    const localeType = inferType(locale);
    const fullScopeWithLocale = [
      localeType == "string" ? locale : localeType,
      fullScope
    ].join(i18n.defaultSeparator);
    return `[missing "${fullScopeWithLocale}" translation]`;
  };
  var errorStrategy = (i18n, scope, options) => {
    const fullScope = getFullScope(i18n, scope, options);
    const fullScopeWithLocale = [i18n.locale, fullScope].join(i18n.defaultSeparator);
    throw new Error(`Missing translation: ${fullScopeWithLocale}`);
  };
  var MissingTranslation = class {
    constructor(i18n) {
      this.i18n = i18n;
      this.registry = {};
      this.register("guess", guessStrategy);
      this.register("message", messageStrategy);
      this.register("error", errorStrategy);
    }
    register(name, strategy) {
      this.registry[name] = strategy;
    }
    get(scope, options) {
      var _a;
      return this.registry[(_a = options.missingBehavior) !== null && _a !== void 0 ? _a : this.i18n.missingBehavior](this.i18n, scope, options);
    }
  };

  // node_modules/i18n-js/dist/import/I18n.js
  var __awaiter = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var DEFAULT_I18N_OPTIONS = {
    defaultLocale: "en",
    locale: "en",
    defaultSeparator: ".",
    placeholder: /(?:\{\{|%\{)(.*?)(?:\}\}?)/gm,
    enableFallback: false,
    missingBehavior: "message",
    missingTranslationPrefix: "",
    missingPlaceholder: (_i18n, placeholder) => `[missing "${placeholder}" value]`,
    nullPlaceholder: (i18n, placeholder, message, options) => i18n.missingPlaceholder(i18n, placeholder, message, options),
    transformKey: (key) => key
  };
  var I18n2 = class {
    constructor(translations = {}, options = {}) {
      this._locale = DEFAULT_I18N_OPTIONS.locale;
      this._defaultLocale = DEFAULT_I18N_OPTIONS.defaultLocale;
      this._version = 0;
      this.onChangeHandlers = [];
      this.translations = {};
      this.t = this.translate;
      this.p = this.pluralize;
      this.l = this.localize;
      this.distanceOfTimeInWords = this.timeAgoInWords;
      const { locale, enableFallback, missingBehavior, missingTranslationPrefix, missingPlaceholder, nullPlaceholder, defaultLocale, defaultSeparator, placeholder, transformKey } = Object.assign(Object.assign({}, DEFAULT_I18N_OPTIONS), options);
      this.locale = locale;
      this.defaultLocale = defaultLocale;
      this.defaultSeparator = defaultSeparator;
      this.enableFallback = enableFallback;
      this.locale = locale;
      this.missingBehavior = missingBehavior;
      this.missingTranslationPrefix = missingTranslationPrefix;
      this.missingPlaceholder = missingPlaceholder;
      this.nullPlaceholder = nullPlaceholder;
      this.placeholder = placeholder;
      this.pluralization = new Pluralization(this);
      this.locales = new Locales(this);
      this.missingTranslation = new MissingTranslation(this);
      this.transformKey = transformKey;
      this.interpolate = interpolate2;
      this.store(translations);
    }
    store(translations) {
      (0, import_merge.default)(this.translations, translations);
      this.hasChanged();
    }
    get locale() {
      return this._locale || this.defaultLocale || "en";
    }
    set locale(newLocale) {
      if (typeof newLocale !== "string") {
        throw new Error(`Expected newLocale to be a string; got ${inferType(newLocale)}`);
      }
      const changed = this._locale !== newLocale;
      this._locale = newLocale;
      if (changed) {
        this.hasChanged();
      }
    }
    get defaultLocale() {
      return this._defaultLocale || "en";
    }
    set defaultLocale(newLocale) {
      if (typeof newLocale !== "string") {
        throw new Error(`Expected newLocale to be a string; got ${inferType(newLocale)}`);
      }
      const changed = this._defaultLocale !== newLocale;
      this._defaultLocale = newLocale;
      if (changed) {
        this.hasChanged();
      }
    }
    translate(scope, options) {
      options = Object.assign({}, options);
      const translationOptions = createTranslationOptions(this, scope, options);
      let translation;
      const hasFoundTranslation = translationOptions.some((translationOption) => {
        if (isSet(translationOption.scope)) {
          translation = lookup(this, translationOption.scope, options);
        } else if (isSet(translationOption.message)) {
          translation = translationOption.message;
        }
        return translation !== void 0 && translation !== null;
      });
      if (!hasFoundTranslation) {
        return this.missingTranslation.get(scope, options);
      }
      if (typeof translation === "string") {
        translation = this.interpolate(this, translation, options);
      } else if (typeof translation === "object" && translation && isSet(options.count)) {
        translation = pluralize({
          i18n: this,
          count: options.count || 0,
          scope: translation,
          options,
          baseScope: getFullScope(this, scope, options)
        });
      }
      if (options && translation instanceof Array) {
        translation = translation.map((entry) => typeof entry === "string" ? interpolate2(this, entry, options) : entry);
      }
      return translation;
    }
    pluralize(count, scope, options) {
      return pluralize({
        i18n: this,
        count,
        scope,
        options: Object.assign({}, options),
        baseScope: getFullScope(this, scope, options !== null && options !== void 0 ? options : {})
      });
    }
    localize(type, value, options) {
      options = Object.assign({}, options);
      if (value === void 0 || value === null) {
        return "";
      }
      switch (type) {
        case "currency":
          return this.numberToCurrency(value);
        case "number":
          return formatNumber(value, Object.assign({ delimiter: ",", precision: 3, separator: ".", significant: false, stripInsignificantZeros: false }, lookup(this, "number.format")));
        case "percentage":
          return this.numberToPercentage(value);
        default: {
          let localizedValue;
          if (type.match(/^(date|time)/)) {
            localizedValue = this.toTime(type, value);
          } else {
            localizedValue = value.toString();
          }
          return interpolate2(this, localizedValue, options);
        }
      }
    }
    toTime(scope, input) {
      const date = parseDate(input);
      const format = lookup(this, scope);
      if (date.toString().match(/invalid/i)) {
        return date.toString();
      }
      if (!format) {
        return date.toString();
      }
      return this.strftime(date, format);
    }
    numberToCurrency(input, options = {}) {
      return formatNumber(input, Object.assign(Object.assign(Object.assign({ delimiter: ",", format: "%u%n", precision: 2, separator: ".", significant: false, stripInsignificantZeros: false, unit: "$" }, camelCaseKeys(this.get("number.format"))), camelCaseKeys(this.get("number.currency.format"))), options));
    }
    numberToPercentage(input, options = {}) {
      return formatNumber(input, Object.assign(Object.assign(Object.assign({ delimiter: "", format: "%n%", precision: 3, stripInsignificantZeros: false, separator: ".", significant: false }, camelCaseKeys(this.get("number.format"))), camelCaseKeys(this.get("number.percentage.format"))), options));
    }
    numberToHumanSize(input, options = {}) {
      return numberToHumanSize(this, input, Object.assign(Object.assign(Object.assign({ delimiter: "", precision: 3, significant: true, stripInsignificantZeros: true, units: {
        billion: "Billion",
        million: "Million",
        quadrillion: "Quadrillion",
        thousand: "Thousand",
        trillion: "Trillion",
        unit: ""
      } }, camelCaseKeys(this.get("number.human.format"))), camelCaseKeys(this.get("number.human.storage_units"))), options));
    }
    numberToHuman(input, options = {}) {
      return numberToHuman(this, input, Object.assign(Object.assign(Object.assign(Object.assign({ delimiter: "", separator: ".", precision: 3, significant: true, stripInsignificantZeros: true, format: "%n %u", roundMode: "default", units: {
        billion: "Billion",
        million: "Million",
        quadrillion: "Quadrillion",
        thousand: "Thousand",
        trillion: "Trillion",
        unit: ""
      } }, camelCaseKeys(this.get("number.format"))), camelCaseKeys(this.get("number.human.format"))), camelCaseKeys(this.get("number.human.decimal_units"))), options));
    }
    numberToRounded(input, options) {
      return formatNumber(input, Object.assign({ unit: "", precision: 3, significant: false, separator: ".", delimiter: "", stripInsignificantZeros: false }, options));
    }
    numberToDelimited(input, options = {}) {
      return numberToDelimited(input, Object.assign({ delimiterPattern: /(\d)(?=(\d\d\d)+(?!\d))/g, delimiter: ",", separator: "." }, options));
    }
    withLocale(locale, callback) {
      return __awaiter(this, void 0, void 0, function* () {
        const originalLocale = this.locale;
        try {
          this.locale = locale;
          yield callback();
        } finally {
          this.locale = originalLocale;
        }
      });
    }
    strftime(date, format, options = {}) {
      return strftime(date, format, Object.assign(Object.assign(Object.assign({}, camelCaseKeys(lookup(this, "date"))), { meridian: {
        am: lookup(this, "time.am") || "AM",
        pm: lookup(this, "time.pm") || "PM"
      } }), options));
    }
    update(path2, override, options = { strict: false }) {
      if (options.strict && !(0, import_has.default)(this.translations, path2)) {
        throw new Error(`The path "${path2}" is not currently defined`);
      }
      const currentNode = (0, import_get.default)(this.translations, path2);
      const currentType = inferType(currentNode);
      const overrideType = inferType(override);
      if (options.strict && currentType !== overrideType) {
        throw new Error(`The current type for "${path2}" is "${currentType}", but you're trying to override it with "${overrideType}"`);
      }
      let newNode;
      if (overrideType === "object") {
        newNode = Object.assign(Object.assign({}, currentNode), override);
      } else {
        newNode = override;
      }
      const components = path2.split(this.defaultSeparator);
      const prop = components.pop();
      let buffer = this.translations;
      for (const component of components) {
        if (!buffer[component]) {
          buffer[component] = {};
        }
        buffer = buffer[component];
      }
      buffer[prop] = newNode;
      this.hasChanged();
    }
    toSentence(items, options = {}) {
      const { wordsConnector, twoWordsConnector, lastWordConnector } = Object.assign(Object.assign({ wordsConnector: ", ", twoWordsConnector: " and ", lastWordConnector: ", and " }, camelCaseKeys(lookup(this, "support.array"))), options);
      const size = items.length;
      switch (size) {
        case 0:
          return "";
        case 1:
          return `${items[0]}`;
        case 2:
          return items.join(twoWordsConnector);
        default:
          return [
            items.slice(0, size - 1).join(wordsConnector),
            lastWordConnector,
            items[size - 1]
          ].join("");
      }
    }
    timeAgoInWords(fromTime, toTime, options = {}) {
      return timeAgoInWords(this, fromTime, toTime, options);
    }
    onChange(callback) {
      this.onChangeHandlers.push(callback);
      return () => {
        this.onChangeHandlers.splice(this.onChangeHandlers.indexOf(callback), 1);
      };
    }
    get version() {
      return this._version;
    }
    formatNumber(input, options = {}) {
      options = Object.assign(Object.assign({ delimiter: ",", precision: 3, separator: ".", unit: "", format: "%u%n", significant: false, stripInsignificantZeros: false }, camelCaseKeys(this.get("number.format"))), options);
      return formatNumber(input, options);
    }
    get(scope) {
      return lookup(this, scope);
    }
    runCallbacks() {
      this.onChangeHandlers.forEach((callback) => callback(this));
    }
    hasChanged() {
      this._version += 1;
      this.runCallbacks();
    }
  };

  // app/javascript/locales/rtiss_locales.json
  var rtiss_locales_default = {
    de: {
      js: {
        aussendung: {
          filter_not_saved_confirm: "Unter den Filterregeln gibt es ungespeicherte \xC4nderungen. Mit einem Klick auf OK werden diese verworfen. Um die \xC4nderungen zu speichern, klicken Sie auf 'Abbrechen', dann auf 'Filter anwenden'!",
          loschen_bestaetigen: "Wollen Sie das Filter '%{filtername}' wirklich entfernen?"
        },
        fehlermeldungen: {
          unknown_error_txt: "Es ist ein schwerwiegender Fehler aufgetreten. Falls Sie dies melden m\xF6chten, kontaktieren Sie bitte unser <a href='/hilfe/zu/tiss/support' target='_blank'>TISS Support Team</a>."
        },
        fragebogen: {
          fragezeile_loeschen_bestaetigung: "Wollen Sie diese Frage wirklich l\xF6schen?",
          moeglichkeit_loeschen_bestaetigung: "Wollen Sie diese M\xF6glichkeit wirklich l\xF6schen?"
        }
      }
    },
    en: {
      js: {
        aussendung: {
          filter_not_saved_confirm: "There are unsaved changes to the filter rules. Clicking \u2018OK\u2019 will discard these changes. To save the changes, click \u2018Cancel,\u2019 then click \u2018Apply Filter\u2019!",
          loschen_bestaetigen: "Do you really want to remove the Filter '%{filtername}'?"
        },
        fehlermeldungen: {
          unknown_error_txt: "Sorry, something went wrong while processing your request. If you would like to report this error, please contact our <a href='/hilfe/zu/tiss/support' target='_blank'>TISS Support Team</a>."
        },
        fragebogen: {
          fragezeile_loeschen_bestaetigung: "Do you really want to delete this question?",
          moeglichkeit_loeschen_bestaetigung: "Do you really want to delete this option?"
        }
      }
    }
  };

  // app/javascript/locales/index.js
  var TissI18n2 = new I18n2(rtiss_locales_default);
  TissI18n2.locale = document.documentElement.lang || "de";
  TissI18n2.enableFallback = true;
  TissI18n2.defaultLocale = "de";
  window.TissI18n = TissI18n2;

  // app/javascript/web_components/tiss_search.js
  var TissSearch = class extends HTMLElement {
    connectedCallback() {
      this.queryUrl = this.getAttribute("query-url") || this.getAttribute("data-query-url") || "/autocomplete/person/suche";
      this.label = this.getAttribute("label") || this.getAttribute("data-label") || "Suche";
      this.autofocus = this.getAttribute("autofocus") === "true" || this.getAttribute("data-autofocus") === "true";
      this.innerHTML = `
            <div class="autocomplete-container"
                 data-controller="autocomplete-component"
                 data-autocomplete-component-query-url-value="${this.queryUrl}"
                 data-autocomplete-component-loading-class="autocomplete-busy"
                 data-action="click@window->autocomplete-component#closeWhenOutside 
                              focusin@window->autocomplete-component#closeWhenOutside 
                              keydown->autocomplete-component#navigate"
                 role="search">
              <div class="autocomplete-input-wrapper">
                <div class="autocomplete-input-icon">
                  <!-- Heroicon name: solid/search -->
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
                  </svg>
                </div>
                <input name="suchfeld"
                       data-autocomplete-component-target="input"
                       data-action="input->autocomplete-component#search click->autocomplete-component#openWhenFilled focus->autocomplete-component#openWhenFilled"
                       placeholder="${this.label}"
                       type="search"
                       autocomplete="off"
                       spellcheck="false"
                       data-controller="hotkey" data-hotkey="s,S"
                       role="combobox" aria-autocomplete="list" aria-label="${this.label}"
                       ${this.autofocus ? "autofocus" : ""}>
                <div class="autocomplete-loading" data-autocomplete-component-target="resultLoading">
                  <span></span> <img src="${this.getBaseUrl()}/static/2.5.2/global/icons/ajax-loader.gif" alt="Ladeanzeige">
                </div>
              </div>
              <div data-autocomplete-component-target="results" class="autocomplete-results">
                <div></div>
              </div>
            </div>`;
    }
    /**
     * Get the base url from the query url
     */
    getBaseUrl() {
      let baseUrl = "";
      if (this.queryUrl.startsWith("http://")) {
        baseUrl = this.queryUrl.substring(0, this.queryUrl.indexOf("/", 7));
      } else if (this.queryUrl.startsWith("https://")) {
        baseUrl = this.queryUrl.substring(0, this.queryUrl.indexOf("/", 8));
      }
      return baseUrl;
    }
  };
  window.customElements.define("tiss-search", TissSearch);

  // app/javascript/web_components/tiss_notifications.js
  var TissNotifications = class extends HTMLElement {
    connectedCallback() {
      this.baseUrl = this.getAttribute("url") || "";
      this.notificationsUrl = `${this.baseUrl}/tools/demo/notifications`;
      this.innerHTML = `<turbo-frame id="tiss-notifications" src="${this.notificationsUrl}"></turbo-frame>`;
    }
  };
  window.customElements.define("tiss-notifications", TissNotifications);

  // app/javascript/web_components/tiss_system_message.js
  var STORAGE_KEY = "tiss-system-message-seen";
  var styles = new CSSStyleSheet();
  styles.replaceSync(`

  .systemMessagesPanel .infoMessage,
  .systemMessagesPanel .errorMessage,
  .systemMessagesPanel .warnMessage,
  .systemMessagesPanel .successMessage {
      padding: 11px 10px 11px 49px;
      font-weight: bold;
      font-size: 12px;
      line-height: 16px;
      margin: 8px 0;
      background-position: 14px 7px;
      display: block;
  }
    
  tiss-system-message .systemMessagesPanel li[class*="Message"] {
    display: flex;
    align-items: flex-start;
    margin: 2.4rem 0 0 0 !important;
  }

  @media screen and (max-width: 529px) {
    tiss-system-message .systemMessagesPanel li[class*="Message"] {
      margin: 1.6rem 0 0 0 !important;
    }
  }

  tiss-system-message .systemMessagesPanel li > div:first-child {
    flex: 1;
  }

  tiss-system-message .systemMessagesPanel [data-dismiss] {
    all: unset;
    background: none !important;
    margin: -5px 0 1rem 1rem;
    padding: 0;
    font-size: 2rem !important;
    line-height: 1;
    cursor: pointer;
  }

  tiss-system-message .systemMessagesPanel [data-dismiss]:focus-visible {
    outline: 2px solid currentColor;
  }

  tiss-system-message .systemMessagesPanel h3 {
    margin: 0 0 0.5rem 0 !important;
    padding: 0;
  }
`);
  var TissSystemMessage = class extends HTMLElement {
    constructor() {
      super();
      this.addEventListener("turbo:frame-missing", (event) => event.preventDefault());
      this.addEventListener("turbo:before-frame-render", (event) => {
        if (this.preview) return;
        const message = event.detail.newFrame.querySelector("[data-version]");
        if (message && this.seenVersion() === message.dataset.version) message.remove();
      });
      this.addEventListener("click", (event) => {
        if (!event.target.closest("[data-dismiss]")) return;
        if (this.preview) return;
        const message = this.querySelector("[data-version]");
        if (!message) return;
        this.markSeen(message.dataset.version);
        message.remove();
      });
    }
    connectedCallback() {
      if (!document.adoptedStyleSheets.includes(styles)) {
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, styles];
      }
      const baseUrl = this.getAttribute("url") || "";
      const systemMessageUrl = `${baseUrl}/tools/system_nachricht/aktuell`;
      const lang = document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "de";
      const params = new URLSearchParams({ lang });
      if (this.preview) params.set("preview", "true");
      const frame = document.createElement("turbo-frame");
      frame.id = "tiss-system-message";
      frame.src = `${systemMessageUrl}?${params}`;
      this.replaceChildren(frame);
    }
    seenVersion() {
      return localStorage.getItem(STORAGE_KEY);
    }
    markSeen(version) {
      localStorage.setItem(STORAGE_KEY, version);
    }
    get preview() {
      return this.getAttribute("preview") === "true";
    }
  };
  customElements.define("tiss-system-message", TissSystemMessage);

  // app/javascript/application.js
  Turbo.session.drive = false;
  Turbo.setProgressBarDelay(200);
})();
