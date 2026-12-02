"use strict";


var unit = require("heya-unit");
var RE2  = require("../../..").RE2;


// tests

unit.add(module, [

	function test_inval(t) {
		"use strict";

		var threw;

		// Max mem limit
		threw = false;
		try {
			new RE2(/^https:\/\/[0-9a-f]{10}\.[0-9a-f]{10}\.com\/[0-9a-f]{32}\.js/u, undefined, 2 << 10);
		} catch (e) {
			threw = true;
			eval(t.TEST("e instanceof SyntaxError"));
			eval(t.TEST("e.message.includes('pattern too large')"));
		}
		t.test(threw);

		// Backreferences
		threw = false;
		try {
			new RE2(/(a)\1/u);
		} catch (e) {
			threw = true;
			eval(t.TEST("e instanceof SyntaxError"));
			eval(t.TEST("e.message.endsWith('invalid escape sequence: \\\\1')"));
		}
		t.test(threw);

		// Lookahead assertions

		// Positive
		threw = false;
		try {
			new RE2(/a(?=b)/u);
		} catch (e) {
			threw = true;
			eval(t.TEST("e instanceof SyntaxError"));
			eval(t.TEST("e.message.endsWith('invalid perl operator: (?=')"));
		}
		t.test(threw);

		// Negative
		threw = false;
		try {
			new RE2(/a(?!b)/u);
		} catch (e) {
			threw = true;
			eval(t.TEST("e instanceof SyntaxError"));
			eval(t.TEST("e.message.endsWith('invalid perl operator: (?!')"));
		}
		t.test(threw);

		// Duplicate capture group names
		threw = false;
		try {
			new RE2("(?<a>x)(?<a>y)", "u");
		} catch (e) {
			threw = true;
			eval(t.TEST("e instanceof SyntaxError"));
			eval(t.TEST("e.message.endsWith('Duplicate capture group name')"));
		}
		t.test(threw);
	},
]);
