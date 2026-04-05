/**
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import { registerBackgroundMessaging } from './src/bootstrapMessaging';
import App from './App';
import { name as appName } from './app.json';

registerBackgroundMessaging();

AppRegistry.registerComponent(appName, () => App);
