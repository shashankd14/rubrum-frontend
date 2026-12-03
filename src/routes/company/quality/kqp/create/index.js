import React from "react";
import asyncComponent from "util/asyncComponent";
import { Route, Switch } from "react-router-dom";

const CreateTemplates = asyncComponent(() => import('./CreateTemplate'));

const QualityTemplateCreate = ({ match }) => {
  return (
    <Switch>
      <Route
        exact
        path={`${match.url}`}
        component={CreateTemplates}
      />
    </Switch>
  );
};

export default QualityTemplateCreate;
