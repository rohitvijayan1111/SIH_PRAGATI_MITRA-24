"use strict";

// excel.js
var express = require('express');

var router = express.Router();

var db = require('../config/db'); // Import your database connection


router.get('/forms', function (req, res) {
  db.query('SELECT * FROM gforms', function (err, results) {
    if (err) throw err;
    res.json(results);
  });
}); // API to save a new form
// API to save a new form

router.post('/forms', function (req, res) {
  var _req$body = req.body,
      name = _req$body.name,
      clientId = _req$body.clientId,
      apiKey = _req$body.apiKey,
      sheetId = _req$body.sheetId;
  var sheetRange = "'3rd year'!B1:C100";
  var sql = 'INSERT INTO gforms (name, clientId, apiKey, sheetId, sheetRange) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, clientId, apiKey, sheetId, sheetRange], function (err, result) {
    if (err) {
      console.error(err); // Log error for debugging

      res.status(500).json({
        message: 'Error inserting form into database'
      });
      return;
    }

    res.json({
      message: 'Form added',
      formId: result.insertId
    });
  });
}); // API to fetch form details by ID

router.get('/forms/:id', function (req, res) {
  var sql = 'SELECT * FROM gforms WHERE id = ?';
  db.query(sql, [req.params.id], function (err, result) {
    if (err) throw err;
    res.json(result[0]);
  });
});
router["delete"]('/forms/:id', function (req, res) {
  var sql = 'DELETE FROM gforms WHERE id = ?';
  db.query(sql, [req.params.id], function (err, result) {
    if (err) {
      console.error('Error deleting form:', err);
      res.status(500).json({
        message: 'Error deleting form from database'
      });
      return;
    }

    res.json({
      message: 'Form deleted'
    });
  });
});
module.exports = router;