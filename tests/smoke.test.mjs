import assert from 'node:assert/strict';

import { Item } from '../src/models/item.model.mjs';
import { User } from '../src/models/user.model.mjs';
import { Article } from '../src/models/article.model.mjs';
import passport from '../src/config/passport.mjs';
import router from '../src/routes/index.mjs';
import {
    requireAdmin,
    checkUserUpdatePermissions,
    checkArticlePermissions,
} from '../src/middlewares/permissions.middleware.mjs';
import { validationMiddleware } from '../src/middlewares/validation.middleware.mjs';

assert.equal(Item.modelName, 'Item');
assert.equal(User.modelName, 'User');
assert.equal(Article.modelName, 'Article');
assert.ok(passport);
assert.ok(router);
assert.equal(typeof requireAdmin, 'function');
assert.equal(typeof checkUserUpdatePermissions, 'function');
assert.equal(typeof checkArticlePermissions, 'function');
assert.equal(typeof validationMiddleware, 'function');

console.log('Smoke test passed: models, middlewares, Passport.js, and routes loaded cleanly');
