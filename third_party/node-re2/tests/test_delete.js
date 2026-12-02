"use strict";


var unit = require("heya-unit");
var RE2  = require("../../..").RE2;


// More instances than fit into the WASM memory when they are not freed.
var INSTANCES = 20000;


// tests

unit.add(module, [

	function test_deleteFreesInstance(t) {
		"use strict";

		var created = 0;
		for (var i = 0; i < INSTANCES; ++i) {
			var re = new RE2("^https?://example" + i + "\\.org/(?<name>[a-z]+)", "u");
			re.delete();
			++created;
		}
		eval(t.TEST("created === INSTANCES"));
	},

	function test_deleteFailedConstructorFreesInstance(t) {
		"use strict";

		var syntaxErrors = 0;
		for (var i = 0; i < INSTANCES; ++i) {
			try {
				new RE2("example" + i + "(a)\\1", "u");
			} catch (e) {
				if (e instanceof SyntaxError) {
					++syntaxErrors;
				}
			}
		}
		eval(t.TEST("syntaxErrors === INSTANCES"));
	},

	function test_deleteTwice(t) {
		"use strict";

		var re = new RE2("a", "u");
		re.delete();
		re.delete();
		t.test(true);
	},

	function test_deleteThenUse(t) {
		"use strict";

		var re = new RE2("a", "u");
		re.delete();

		var threw = false;
		try {
			re.test("a");
		} catch (e) {
			threw = true;
		}
		t.test(threw);
	}
]);
