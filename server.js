const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const dotenv = require('dotenv');
const session = require('express-session');
const passport = require('passport');

const { loadAppConfig } = require('./config/app');
const { loadSessionConfig } = require('./config/session');
const { configurePassport } = require('./config/passport');
const registerRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandlers');

dotenv.config();

const appConfig = loadAppConfig();
const sessionConfig = loadSessionConfig();
configurePassport();
const app = express();

app.set('trust proxy', appConfig.trustProxy);
app.use(helmet());
app.use(cors(appConfig.cors));
app.use(morgan(appConfig.logFormat));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session(sessionConfig));
app.use(passport.initialize());
app.use(passport.session());

registerRoutes(app, appConfig);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(appConfig.port, () => {
  console.log(`Pinyogram server listening on port ${appConfig.port}`);
});

module.exports = app;
