import React from "react";
import asyncComponent from "util/asyncComponent";
import { Route, Switch } from "react-router-dom";

const TemplatesAsync = asyncComponent(() => import('./Templates'));
const Create = asyncComponent(() => import('./create'));
const Linked = asyncComponent(() => import('./linked'));

const QualityTemplate = ({ match }) => {
  return (
    <Switch>
      <Route
        exact
        path={`${match.url}/`}
        component={TemplatesAsync}
      />
      <Route
        path={`${match.url}/create`}
        component={Create}
      />
      <Route
        path={`${match.url}/view/:id`}
        component={Create}
      />
      <Route
        path={`${match.url}/edit/:id`}
        component={Create}
      />
      <Route
        path={`${match.url}/link`}
        component={Linked}
      />
      {/* <Route path={`${match.url}/link/edit/:id`} component={asyncComponent(() => import('./linked'))} />
            <Route path={`${match.url}/link/view/:id`} component={asyncComponent(() => import('./linked'))} /> */}
    </Switch>
  );
};

export default QualityTemplate;
