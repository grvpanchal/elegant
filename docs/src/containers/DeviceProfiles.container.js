import {
  exportProfile,
  importProfile,
  removeProfile,
  signInOnDevice,
  signOut,
} from "elegant/state/account/account.operations.js";
import { getNotice, getProfiles, getUser } from "elegant/state/account/account.selectors.js";
import DeviceProfiles from "elegant/ui/organisms/DeviceProfiles/DeviceProfiles.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(DeviceProfiles, {
  props: (state) => ({ profiles: getProfiles(state), user: getUser(state), notice: getNotice(state) }),
  on: { use: signInOnDevice, stop: signOut, remove: removeProfile, export: exportProfile, import: importProfile },
});
