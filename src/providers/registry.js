'use strict';

const tsPuppeteer = require('./tsPuppeteer');

/**
 * Provider contract:
 *   id: string                       stable identifier, used by --provider flag
 *   label: string                    exact selector text shown to the user
 *   description?: string
 *   validateOptions(raw) -> { options } | { error }
 *   create(options, ctx) -> Promise<{ success, projectPath, nextSteps }>
 *
 * This is a static list by design (see blueprint Section 5): one provider
 * today, no dynamic/plugin loading until a second provider justifies it.
 */
const PROVIDERS = [tsPuppeteer];

function listProviders() {
  return PROVIDERS.map((p) => ({ id: p.id, label: p.label, description: p.description }));
}

function getProvider(id) {
  return PROVIDERS.find((p) => p.id === id) || null;
}

module.exports = { listProviders, getProvider };
